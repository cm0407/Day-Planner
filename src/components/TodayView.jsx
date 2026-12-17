import { useState } from 'react'
import { dayAgenda, freeGaps } from '../lib/schedule.js'
import { DAYS, DAY_NAMES, formatDuration, formatTime, toMinutes } from '../lib/time.js'
import { blockColor } from '../lib/colors.js'
import Timeline from './Timeline.jsx'

const PX_PER_MIN = 1.1

// One day up close: the timeline on the left, a written agenda on the right.
// Defaults to today, but the day buttons let you look ahead.
export default function TodayView({ plan, study, goalColors, today, now }) {
  const [day, setDay] = useState(today)
  const from = toMinutes(plan.settings.wake)
  const to = toMinutes(plan.settings.sleep)
  const agenda = dayAgenda(plan, study, day)
  const isToday = day === today

  const next = isToday ? agenda.find((b) => b.end > now) : null
  const freeMinutes = freeGaps(agenda, from, to).reduce((sum, g) => sum + g.end - g.start, 0)
  const studyMinutes = agenda
    .filter((b) => b.kind === 'study')
    .reduce((sum, b) => sum + b.end - b.start, 0)

  return (
    <section className="panel today">
      <div className="today-top">
        <h2>// {isToday ? 'today' : DAY_NAMES[day].toLowerCase()}</h2>
        <div className="day-switch" role="group" aria-label="Pick a day">
          {DAYS.map((d, i) => (
            <button
              key={d}
              className={i === day ? 'chip is-on' : 'chip'}
              onClick={() => setDay(i)}
              aria-pressed={i === day}
            >
              {d}
              {i === today && ' •'}
            </button>
          ))}
        </div>
      </div>

      <div className="today-body">
        <div className="today-timeline">
          <Timeline
            blocks={agenda}
            from={from}
            to={to}
            pxPerMin={PX_PER_MIN}
            goalColors={goalColors}
            nowMinutes={isToday ? now : null}
            showHourLabels
          />
        </div>

        <div className="agenda">
          {next && (
            <div className="up-next" style={{ '--block-color': blockColor(next, goalColors) }}>
              <span className="eyebrow">{next.start <= now ? 'happening now' : 'up next'}</span>
              <strong>{next.label}</strong>
              <span>
                {formatTime(next.start)} – {formatTime(next.end)}
              </span>
            </div>
          )}

          <div className="stats">
            <div>
              <span className="eyebrow">study</span>
              <strong>{formatDuration(studyMinutes)}</strong>
            </div>
            <div>
              <span className="eyebrow">free time</span>
              <strong>{formatDuration(freeMinutes)}</strong>
            </div>
          </div>

          {agenda.length === 0 ? (
            <p className="muted">Nothing planned. Add classes and routines in Setup.</p>
          ) : (
            <ol className="agenda-list">
              {agenda.map((b) => (
                <li
                  key={b.id}
                  className={isToday && b.end <= now ? 'is-past' : ''}
                  style={{ '--block-color': blockColor(b, goalColors) }}
                >
                  <span className="agenda-time">{formatTime(b.start)}</span>
                  <span className="agenda-label">
                    {b.label}
                    {b.detail && <small> · {b.detail}</small>}
                  </span>
                  <span className="agenda-kind">
                    {b.kind === 'routine' ? b.category : b.kind} · {formatDuration(b.end - b.start)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}
