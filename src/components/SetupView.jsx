import { useState } from 'react'
import { CATEGORY_COLORS } from '../lib/colors.js'
import { CLASS_COLORS, ROUTINE_CATEGORIES, newId } from '../lib/storage.js'
import { DAYS, formatDuration, formatTime, toMinutes } from '../lib/time.js'

// Everything you type in by hand: classes, routines, study goals, settings.

export default function SetupView({ plan, setPlan, onStartFresh, onLoadExample }) {
  const update = (key) => (value) => setPlan((p) => ({ ...p, [key]: value }))

  return (
    <div className="setup">
      <FixedItemPanel
        title="classes"
        hint="Enter each class once; it repeats every week."
        kind="class"
        items={plan.classes}
        onChange={update('classes')}
      />
      <FixedItemPanel
        title="routines"
        hint="Things that happen at the same time on set days: meals, gym, work shifts, commute."
        kind="routine"
        items={plan.routines}
        onChange={update('routines')}
      />
      <StudyPanel goals={plan.studyGoals} onChange={update('studyGoals')} />
      <SettingsPanel
        settings={plan.settings}
        onChange={update('settings')}
        onStartFresh={onStartFresh}
        onLoadExample={onLoadExample}
      />
    </div>
  )
}

function blankItem(kind, count) {
  const base = { id: null, name: '', days: [], start: '09:00', end: '10:00' }
  return kind === 'class'
    ? { ...base, location: '', color: CLASS_COLORS[count % CLASS_COLORS.length] }
    : { ...base, category: 'personal' }
}

// Shared by classes and routines: a list with Edit/Delete, and a form below
// it that either adds a new item or saves changes to the one being edited.
function FixedItemPanel({ title, hint, kind, items, onChange }) {
  const [draft, setDraft] = useState(() => blankItem(kind, items.length))
  const [error, setError] = useState('')
  const editing = draft.id !== null
  const set = (field) => (e) => setDraft({ ...draft, [field]: e.target.value })

  function toggleDay(i) {
    const days = draft.days.includes(i) ? draft.days.filter((d) => d !== i) : [...draft.days, i]
    setDraft({ ...draft, days: days.sort() })
  }

  function save(e) {
    e.preventDefault()
    if (!draft.name.trim()) return setError('Give it a name.')
    if (draft.days.length === 0) return setError('Pick at least one day.')
    if (toMinutes(draft.end) <= toMinutes(draft.start)) {
      return setError('The end time has to be after the start time.')
    }
    const item = { ...draft, name: draft.name.trim(), id: draft.id ?? newId() }
    onChange(editing ? items.map((x) => (x.id === item.id ? item : x)) : [...items, item])
    setDraft(blankItem(kind, items.length + 1))
    setError('')
  }

  function remove(id) {
    onChange(items.filter((x) => x.id !== id))
    if (draft.id === id) setDraft(blankItem(kind, items.length))
  }

  return (
    <section className="panel">
      <h2>{title}</h2>
      <p className="muted">{hint}</p>

      {items.length > 0 && (
        <ul className="item-list">
          {items.map((x) => (
            <li key={x.id}>
              <span className="swatch" style={{ background: x.color ?? CATEGORY_COLORS[x.category] }} />
              <span className="item-main">
                <strong>{x.name}</strong>
                <small>
                  {x.days.map((d) => DAYS[d]).join(' ')} · {formatTime(toMinutes(x.start))} –{' '}
                  {formatTime(toMinutes(x.end))}
                  {x.location && ` · ${x.location}`}
                  {x.category && ` · ${x.category}`}
                </small>
              </span>
              <button className="link-btn" onClick={() => setDraft(x)}>
                edit
              </button>
              <button className="link-btn danger" onClick={() => remove(x.id)}>
                delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="item-form" onSubmit={save}>
        <label>
          Name
          <input
            value={draft.name}
            onChange={set('name')}
            placeholder={kind === 'class' ? 'TCSS 490' : 'Gym'}
          />
        </label>

        <fieldset className="days">
          <legend>Days</legend>
          {DAYS.map((d, i) => (
            <button
              type="button"
              key={d}
              className={draft.days.includes(i) ? 'chip is-on' : 'chip'}
              aria-pressed={draft.days.includes(i)}
              onClick={() => toggleDay(i)}
            >
              {d}
            </button>
          ))}
        </fieldset>

        <div className="row">
          <label>
            Start
            <input type="time" value={draft.start} onChange={set('start')} />
          </label>
          <label>
            End
            <input type="time" value={draft.end} onChange={set('end')} />
          </label>
        </div>

        {kind === 'class' ? (
          <>
            <label>
              Location <span className="muted">(optional)</span>
              <input value={draft.location} onChange={set('location')} placeholder="Room 105" />
            </label>
            <fieldset className="colors">
              <legend>Color</legend>
              {CLASS_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={draft.color === c ? 'color-dot is-on' : 'color-dot'}
                  style={{ background: c }}
                  aria-label={`Color ${c}`}
                  aria-pressed={draft.color === c}
                  onClick={() => setDraft({ ...draft, color: c })}
                />
              ))}
            </fieldset>
          </>
        ) : (
          <label>
            Type
            <select value={draft.category} onChange={set('category')}>
              {ROUTINE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button className="btn" type="submit">
            {editing ? 'Save changes' : `Add ${kind}`}
          </button>
          {editing && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setDraft(blankItem(kind, items.length))
                setError('')
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

// Study goals: "N hours a week for X, in sessions of M minutes".
// The app finds the time slots itself.
function StudyPanel({ goals, onChange }) {
  const [label, setLabel] = useState('')
  const [hours, setHours] = useState(4)
  const [session, setSession] = useState(60)

  const edit = (id, field, value) =>
    onChange(goals.map((g) => (g.id === id ? { ...g, [field]: value } : g)))

  function add(e) {
    e.preventDefault()
    if (!label.trim()) return
    onChange([
      ...goals,
      {
        id: newId(),
        label: label.trim(),
        hoursPerWeek: Number(hours),
        sessionMinutes: Number(session),
      },
    ])
    setLabel('')
  }

  return (
    <section className="panel">
      <h2>study goals</h2>
      <p className="muted">
        Say how much you want to study for something each week. The planner finds open time and
        spreads the sessions across the week (dashed blocks).
      </p>

      {goals.length > 0 && (
        <table className="goal-table">
          <thead>
            <tr>
              <th>For</th>
              <th>Hours / week</th>
              <th>Session length</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {goals.map((g) => (
              <tr key={g.id}>
                <td>
                  <input
                    value={g.label}
                    onChange={(e) => edit(g.id, 'label', e.target.value)}
                    aria-label="Goal name"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0.5"
                    max="40"
                    step="0.5"
                    value={g.hoursPerWeek}
                    onChange={(e) => edit(g.id, 'hoursPerWeek', Number(e.target.value))}
                    aria-label="Hours per week"
                  />
                </td>
                <td>
                  <SessionSelect
                    value={g.sessionMinutes}
                    onChange={(v) => edit(g.id, 'sessionMinutes', v)}
                  />
                </td>
                <td>
                  <button
                    className="link-btn danger"
                    onClick={() => onChange(goals.filter((x) => x.id !== g.id))}
                  >
                    delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <form className="item-form inline" onSubmit={add}>
        <label>
          Study for
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="TCSS 490" />
        </label>
        <label>
          Hours / week
          <input
            type="number"
            min="0.5"
            max="40"
            step="0.5"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </label>
        <label>
          Session length
          <SessionSelect value={Number(session)} onChange={setSession} />
        </label>
        <button className="btn" type="submit">
          Add goal
        </button>
      </form>
    </section>
  )
}

function SessionSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {[30, 45, 60, 90, 120, 180].map((m) => (
        <option key={m} value={m}>
          {formatDuration(m)}
        </option>
      ))}
    </select>
  )
}

function SettingsPanel({ settings, onChange, onStartFresh, onLoadExample }) {
  const set = (field, asNumber = false) => (e) =>
    onChange({ ...settings, [field]: asNumber ? Number(e.target.value) : e.target.value })

  return (
    <section className="panel">
      <h2>settings</h2>
      <div className="row">
        <label>
          Wake up
          <input type="time" value={settings.wake} onChange={set('wake')} />
        </label>
        <label>
          Bedtime
          <input type="time" value={settings.sleep} onChange={set('sleep')} />
        </label>
      </div>
      <div className="row">
        <label>
          Study no earlier than
          <input type="time" value={settings.studyStart} onChange={set('studyStart')} />
        </label>
        <label>
          Study no later than
          <input type="time" value={settings.studyEnd} onChange={set('studyEnd')} />
        </label>
      </div>
      <div className="row">
        <label>
          Break around classes (min)
          <input
            type="number"
            min="0"
            max="60"
            step="5"
            value={settings.buffer}
            onChange={set('buffer', true)}
          />
        </label>
        <label>
          Max study per day (min)
          <input
            type="number"
            min="30"
            max="720"
            step="30"
            value={settings.maxStudyPerDay}
            onChange={set('maxStudyPerDay', true)}
          />
        </label>
      </div>

      <div className="form-actions">
        <button className="btn ghost" onClick={onLoadExample}>
          Load example week
        </button>
        <button className="btn ghost danger" onClick={onStartFresh}>
          Start fresh
        </button>
      </div>
    </section>
  )
}
