import { describe, expect, it } from 'vitest'
import { findProblems, freeGaps, planStudy } from './schedule.js'
import { DEFAULT_SETTINGS } from './storage.js'

const plan = (over = {}) => ({
  settings: { ...DEFAULT_SETTINGS, buffer: 0, ...over.settings },
  classes: over.classes ?? [],
  routines: over.routines ?? [],
  studyGoals: over.studyGoals ?? [],
})

describe('freeGaps', () => {
  it('returns the whole window when nothing is busy', () => {
    expect(freeGaps([], 480, 600)).toEqual([{ start: 480, end: 600 }])
  })

  it('cuts out busy blocks, padded by the buffer', () => {
    const busy = [{ start: 600, end: 660 }]
    expect(freeGaps(busy, 480, 780, 15)).toEqual([
      { start: 480, end: 585 },
      { start: 675, end: 780 },
    ])
  })

  it('handles overlapping busy blocks', () => {
    const busy = [
      { start: 500, end: 600 },
      { start: 550, end: 650 },
    ]
    expect(freeGaps(busy, 480, 700)).toEqual([
      { start: 480, end: 500 },
      { start: 650, end: 700 },
    ])
  })
})

describe('planStudy', () => {
  it('places every hour of a goal and spreads it across days', () => {
    const p = plan({
      studyGoals: [{ id: 'a', label: 'A', hoursPerWeek: 6, sessionMinutes: 90 }],
    })
    const { blocks, unplaced } = planStudy(p)
    expect(blocks).toHaveLength(4)
    expect(new Set(blocks.map((b) => b.day)).size).toBe(4)
    expect(unplaced).toEqual([])
  })

  it('makes a shorter last session for leftover time', () => {
    const p = plan({
      studyGoals: [{ id: 'a', label: 'A', hoursPerWeek: 5, sessionMinutes: 120 }],
    })
    const lengths = planStudy(p).blocks.map((b) => b.end - b.start)
    expect(lengths).toEqual([120, 120, 60])
  })

  it('never puts study on top of a class', () => {
    const p = plan({
      settings: { studyStart: '09:00', studyEnd: '12:00' },
      classes: [
        {
          id: 'c',
          name: 'C',
          days: [0, 1, 2, 3, 4, 5, 6],
          start: '09:00',
          end: '11:00',
          location: '',
          color: '',
        },
      ],
      studyGoals: [{ id: 'a', label: 'A', hoursPerWeek: 7, sessionMinutes: 60 }],
    })
    for (const b of planStudy(p).blocks) {
      expect(b.start).toBeGreaterThanOrEqual(11 * 60)
    }
  })

  it('reports time that does not fit', () => {
    const p = plan({
      settings: { maxStudyPerDay: 60 },
      studyGoals: [{ id: 'a', label: 'A', hoursPerWeek: 10, sessionMinutes: 60 }],
    })
    const { blocks, unplaced } = planStudy(p)
    expect(blocks).toHaveLength(7)
    expect(unplaced).toEqual([{ goalId: 'a', minutes: 180 }])
  })
})

describe('findProblems', () => {
  it('catches overlapping classes', () => {
    const c = (id, start, end) => ({ id, name: id, days: [0], start, end })
    const p = plan({ classes: [c('X', '10:00', '11:00'), c('Y', '10:30', '11:30')] })
    expect(findProblems(p)).toEqual(['"X" and "Y" overlap on Monday.'])
  })
})
