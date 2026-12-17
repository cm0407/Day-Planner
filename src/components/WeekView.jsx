import { dayAgenda } from '../lib/schedule.js'
import { DAYS, toMinutes } from '../lib/time.js'
import Timeline from './Timeline.jsx'

const PX_PER_MIN = 0.8

export default function WeekView({ plan, study, goalColors, today, now }) {
  const from = toMinutes(plan.settings.wake)
  const to = toMinutes(plan.settings.sleep)

  return (
    <section className="panel week">
      <h2>// this week</h2>
      <div className="week-grid">
        <div className="week-head" />
        {DAYS.map((d, i) => (
          <div key={d} className={`week-head ${i === today ? 'is-today' : ''}`}>
            {d}
          </div>
        ))}

        <div className="hour-labels">
          <Timeline blocks={[]} from={from} to={to} pxPerMin={PX_PER_MIN} showHourLabels />
        </div>
        {DAYS.map((d, i) => (
          <div key={d} className={`week-col ${i === today ? 'is-today' : ''}`}>
            <Timeline
              blocks={dayAgenda(plan, study, i)}
              from={from}
              to={to}
              pxPerMin={PX_PER_MIN}
              goalColors={goalColors}
              nowMinutes={i === today ? now : null}
              compact
            />
          </div>
        ))}
      </div>
    </section>
  )
}
