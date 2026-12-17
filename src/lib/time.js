// Times are stored as "HH:MM" strings (what <input type="time"> gives us)
// but the scheduler does its math in "minutes since midnight", because
// numbers are easy to compare and add. These helpers convert between them.

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

// "13:30" -> 810
export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// 810 -> "13:30"
export function toHHMM(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// 810 -> "1:30 PM"
export function formatTime(minutes) {
  const h24 = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const suffix = h24 < 12 ? 'AM' : 'PM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

// 90 -> "1h 30m"
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h && m) return `${h}h ${m}m`
  if (h) return `${h}h`
  return `${m}m`
}

// JavaScript's Date counts Sunday as 0. This app counts Monday as 0,
// because a school week starts on Monday.
export function todayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7
}

export function minutesNow(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes()
}
