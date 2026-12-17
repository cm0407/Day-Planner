// The planner's brain. No React in here: just plain data in, plain data out,
// so it can be tested on its own (see schedule.test.js).
//
// The idea is like packing a suitcase: the things that can't move (classes,
// routines) go in first, then study sessions fill the open gaps.

import { DAY_NAMES, toMinutes } from './time.js'

// Every class and routine that happens on one day, as blocks with
// start/end in minutes, sorted by start time.
export function fixedBlocksForDay(plan, day) {
  const blocks = []
  for (const c of plan.classes) {
    if (c.days.includes(day)) {
      blocks.push({
        kind: 'class',
        id: c.id,
        label: c.name,
        detail: c.location,
        color: c.color,
        start: toMinutes(c.start),
        end: toMinutes(c.end),
      })
    }
  }
  for (const r of plan.routines) {
    if (r.days.includes(day)) {
      blocks.push({
        kind: 'routine',
        id: r.id,
        label: r.name,
        category: r.category,
        start: toMinutes(r.start),
        end: toMinutes(r.end),
      })
    }
  }
  return blocks.sort((a, b) => a.start - b.start)
}

// The open stretches of time inside [windowStart, windowEnd] that no busy
// block touches. Busy blocks are padded by `buffer` minutes on each side, so
// a study session never starts the minute a class lets out.
export function freeGaps(busy, windowStart, windowEnd, buffer = 0) {
  const padded = busy
    .map((b) => ({ start: b.start - buffer, end: b.end + buffer }))
    .sort((a, b) => a.start - b.start)

  const gaps = []
  let cursor = windowStart
  for (const b of padded) {
    if (b.end <= cursor) continue // already past this block
    if (b.start > cursor) {
      gaps.push({ start: cursor, end: Math.min(b.start, windowEnd) })
    }
    cursor = Math.max(cursor, b.end)
    if (cursor >= windowEnd) break
  }
  if (cursor < windowEnd) gaps.push({ start: cursor, end: windowEnd })
  return gaps.filter((g) => g.end > g.start)
}

// Split each study goal into sessions. 6 hours in 90-minute sessions is
// 4 sessions; 5 hours in 2-hour sessions is 2h + 2h + 1h.
function sessionsForGoal(goal) {
  const total = Math.round(goal.hoursPerWeek * 60)
  const size = Math.max(15, goal.sessionMinutes)
  const sessions = []
  for (let left = total; left > 0; left -= size) {
    sessions.push({ goal, minutes: Math.min(size, left) })
  }
  return sessions
}

// Take turns between goals (A, B, C, A, B, C, ...) so one class doesn't grab
// all the best time slots before the others get any.
function interleave(lists) {
  const out = []
  const longest = Math.max(0, ...lists.map((l) => l.length))
  for (let i = 0; i < longest; i++) {
    for (const list of lists) if (i < list.length) out.push(list[i])
  }
  return out
}

// Place every study session into the week.
//
// For each session, look at all 7 days and pick the best one that still has
// a gap big enough:
//   1. a day where this goal has the fewest sessions so far (spread it out),
//   2. then the day with the least total study so far (balance the load),
//   3. then the earlier day (so ties always break the same way).
// Within that day it goes in the earliest gap that fits.
//
// Returns { blocks, unplaced }. `unplaced` lists the minutes that didn't fit,
// so the app can warn instead of silently dropping them.
export function planStudy(plan) {
  const s = plan.settings
  const windowStart = Math.max(toMinutes(s.wake), toMinutes(s.studyStart))
  const windowEnd = Math.min(toMinutes(s.sleep), toMinutes(s.studyEnd))
  const buffer = s.buffer

  // busy[day] grows as study sessions are placed
  const busy = []
  for (let day = 0; day < 7; day++) busy.push(fixedBlocksForDay(plan, day))

  const studyPerDay = Array(7).fill(0)
  const goalPerDay = {} // goalId -> [count for each day]
  const blocks = []
  const unplaced = {}

  const queue = interleave(plan.studyGoals.map(sessionsForGoal))

  for (const session of queue) {
    const { goal, minutes } = session
    goalPerDay[goal.id] ??= Array(7).fill(0)

    let best = null
    for (let day = 0; day < 7; day++) {
      if (studyPerDay[day] + minutes > s.maxStudyPerDay) continue
      const gap = freeGaps(busy[day], windowStart, windowEnd, buffer).find(
        (g) => g.end - g.start >= minutes,
      )
      if (!gap) continue
      const score = [goalPerDay[goal.id][day], studyPerDay[day], day]
      if (!best || lessThan(score, best.score)) best = { day, gap, score }
    }

    if (!best) {
      unplaced[goal.id] = (unplaced[goal.id] ?? 0) + minutes
      continue
    }

    const block = {
      kind: 'study',
      id: `${goal.id}-${blocks.length}`,
      goalId: goal.id,
      label: goal.label,
      day: best.day,
      start: best.gap.start,
      end: best.gap.start + minutes,
    }
    blocks.push(block)
    busy[best.day].push(block)
    studyPerDay[best.day] += minutes
    goalPerDay[goal.id][best.day] += 1
  }

  return {
    blocks,
    unplaced: Object.entries(unplaced).map(([goalId, minutes]) => ({
      goalId,
      minutes,
    })),
  }
}

// Compare [a1, a2, a3] with [b1, b2, b3] the way a dictionary sorts words:
// the first number decides, and later numbers only break ties.
function lessThan(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i]
  }
  return false
}

// Everything on one day, fixed and study, in time order.
export function dayAgenda(plan, study, day) {
  return [
    ...fixedBlocksForDay(plan, day),
    ...study.blocks.filter((b) => b.day === day),
  ].sort((a, b) => a.start - b.start)
}

// Problems the user should fix: a class that ends before it starts, or two
// fixed things at the same time.
export function findProblems(plan) {
  const problems = []
  for (const item of [...plan.classes, ...plan.routines]) {
    if (toMinutes(item.end) <= toMinutes(item.start)) {
      problems.push(`"${item.name}" ends before it starts.`)
    }
    if (item.days.length === 0) {
      problems.push(`"${item.name}" isn't on any day.`)
    }
  }
  for (let day = 0; day < 7; day++) {
    const blocks = fixedBlocksForDay(plan, day)
    for (let i = 1; i < blocks.length; i++) {
      for (let j = 0; j < i; j++) {
        if (blocks[i].start < blocks[j].end && blocks[j].start < blocks[i].end) {
          problems.push(
            `"${blocks[j].label}" and "${blocks[i].label}" overlap on ${DAY_NAMES[day]}.`,
          )
        }
      }
    }
  }
  return problems
}
