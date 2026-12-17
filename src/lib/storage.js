// The plan lives in this browser's local storage: no account, no server.
// The "v1" in the key lets a future version change the data's shape and
// still recognize old saves.

const KEY = 'dayplanner:v1'

export const CLASS_COLORS = [
  '#4ade80', // green
  '#2dd4bf', // teal
  '#60a5fa', // blue
  '#a78bfa', // violet
  '#f472b6', // pink
  '#fbbf24', // amber
  '#fb923c', // orange
]

export const ROUTINE_CATEGORIES = ['personal', 'work', 'meal', 'exercise', 'rest']

export const DEFAULT_SETTINGS = {
  wake: '07:00',
  sleep: '23:00',
  studyStart: '08:00', // no study sessions before this...
  studyEnd: '22:00', // ...or after this
  buffer: 15, // minutes of breathing room around classes and routines
  maxStudyPerDay: 240, // minutes
}

export function newId() {
  return crypto.randomUUID()
}

// Made-up example plan, shown the first time so the app isn't empty.
// "Start fresh" in Setup clears it.
export function examplePlan() {
  return {
    settings: { ...DEFAULT_SETTINGS },
    classes: [
      {
        id: newId(),
        name: 'Example: Software Dev',
        days: [0, 2],
        start: '10:00',
        end: '11:50',
        location: 'Room 105',
        color: CLASS_COLORS[0],
      },
      {
        id: newId(),
        name: 'Example: Algorithms',
        days: [1, 3],
        start: '13:30',
        end: '15:20',
        location: 'Room 210',
        color: CLASS_COLORS[2],
      },
    ],
    routines: [
      {
        id: newId(),
        name: 'Lunch',
        days: [0, 1, 2, 3, 4, 5, 6],
        start: '12:00',
        end: '12:45',
        category: 'meal',
      },
      {
        id: newId(),
        name: 'Gym',
        days: [0, 2, 4],
        start: '17:00',
        end: '18:00',
        category: 'exercise',
      },
    ],
    studyGoals: [
      { id: newId(), label: 'Software Dev', hoursPerWeek: 6, sessionMinutes: 90 },
      { id: newId(), label: 'Algorithms', hoursPerWeek: 5, sessionMinutes: 120 },
    ],
  }
}

export function emptyPlan() {
  return { settings: { ...DEFAULT_SETTINGS }, classes: [], routines: [], studyGoals: [] }
}

export function loadPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved) {
      // Fill in any setting added after this plan was saved
      return { ...emptyPlan(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } }
    }
  } catch {
    // Saved data was unreadable: fall through to the example
  }
  return examplePlan()
}

export function savePlan(plan) {
  localStorage.setItem(KEY, JSON.stringify(plan))
}
