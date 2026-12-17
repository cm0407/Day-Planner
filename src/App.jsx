import { useEffect, useMemo, useState } from 'react'
import SetupView from './components/SetupView.jsx'
import TodayView from './components/TodayView.jsx'
import WeekView from './components/WeekView.jsx'
import { findProblems, planStudy } from './lib/schedule.js'
import { CLASS_COLORS, emptyPlan, examplePlan, loadPlan, savePlan } from './lib/storage.js'
import { formatDuration, minutesNow, todayIndex } from './lib/time.js'

const TABS = ['today', 'week', 'setup']

export default function App() {
  // The whole plan is one object. Every change makes a new copy (React's
  // rule), and the effect below saves each new copy to local storage.
  const [plan, setPlan] = useState(loadPlan)
  // The tab lives in the URL (#today, #week, #setup) so each one can be
  // bookmarked and the browser's back button works.
  const [tab, setTabState] = useState(() => {
    const fromUrl = location.hash.slice(1)
    return TABS.includes(fromUrl) ? fromUrl : 'today'
  })
  const setTab = (t) => {
    history.pushState(null, '', `#${t}`)
    setTabState(t)
  }
  useEffect(() => {
    const onPop = () => {
      const fromUrl = location.hash.slice(1)
      setTabState(TABS.includes(fromUrl) ? fromUrl : 'today')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const [clock, setClock] = useState(() => new Date())

  useEffect(() => savePlan(plan), [plan])

  // Tick once a minute so the "now" line and "up next" stay current
  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [])

  // Re-plan study time only when the plan changes, not on every clock tick
  const study = useMemo(() => planStudy(plan), [plan])
  const problems = useMemo(() => findProblems(plan), [plan])

  // A study goal named like a class ("Algorithms" / "Example: Algorithms")
  // borrows that class's color; any other goal gets one from the palette.
  const goalColors = useMemo(() => {
    const colors = {}
    plan.studyGoals.forEach((g, i) => {
      const name = g.label.toLowerCase().trim()
      const match = name && plan.classes.find((c) => c.name.toLowerCase().includes(name))
      colors[g.id] = match?.color ?? CLASS_COLORS[(i + 1) % CLASS_COLORS.length]
    })
    return colors
  }, [plan])

  const shared = {
    plan,
    study,
    goalColors,
    today: todayIndex(clock),
    now: minutesNow(clock),
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Day <em>Planner</em>
        </div>
        <nav className="tabs" aria-label="Views">
          {TABS.map((t) => (
            <button
              key={t}
              className={tab === t ? 'tab is-on' : 'tab'}
              onClick={() => setTab(t)}
              aria-current={tab === t ? 'page' : undefined}
            >
              {t}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {(problems.length > 0 || study.unplaced.length > 0) && (
          <div className="notice" role="status">
            {problems.map((p) => (
              <p key={p}>⚠ {p}</p>
            ))}
            {study.unplaced.map((u) => (
              <p key={u.goalId}>
                ⚠ {formatDuration(u.minutes)} of “
                {plan.studyGoals.find((g) => g.id === u.goalId)?.label}” didn't fit this week. Try
                shorter sessions, fewer hours, or a later study cutoff.
              </p>
            ))}
          </div>
        )}

        {tab === 'today' && <TodayView {...shared} />}
        {tab === 'week' && <WeekView {...shared} />}
        {tab === 'setup' && (
          <SetupView
            plan={plan}
            setPlan={setPlan}
            onLoadExample={() => {
              if (confirm('Replace your plan with the example week?')) setPlan(examplePlan())
            }}
            onStartFresh={() => {
              if (confirm('Delete all classes, routines, and study goals?')) setPlan(emptyPlan())
            }}
          />
        )}
      </main>

      <footer className="site-footer">
        Saved in this browser only · <span className="dashed-key" /> auto-placed study time
      </footer>
    </div>
  )
}
