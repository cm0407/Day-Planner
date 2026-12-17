import { blockColor } from '../lib/colors.js'
import { formatTime } from '../lib/time.js'

// One day drawn as a vertical strip, top = `from`, bottom = `to`
// (both in minutes since midnight). Each block is positioned with
// `top` and `height` worked out from its start and end times.

export default function Timeline({
  blocks,
  from,
  to,
  pxPerMin,
  goalColors,
  nowMinutes = null,
  showHourLabels = false,
  compact = false,
}) {
  const hours = []
  for (let m = Math.ceil(from / 60) * 60; m <= to; m += 60) hours.push(m)

  return (
    <div className="timeline" style={{ height: (to - from) * pxPerMin }}>
      {hours.map((m) => (
        <div key={m} className="hour-line" style={{ top: (m - from) * pxPerMin }}>
          {showHourLabels && <span>{formatTime(m).replace(':00', '')}</span>}
        </div>
      ))}

      {blocks
        .filter((b) => b.end > from && b.start < to)
        .map((b) => {
          const start = Math.max(b.start, from)
          const end = Math.min(b.end, to)
          const height = (end - start) * pxPerMin
          return (
            <div
              key={b.id}
              className={`block block-${b.kind}`}
              style={{
                top: (start - from) * pxPerMin,
                height,
                '--block-color': blockColor(b, goalColors),
              }}
              title={`${b.label}\n${formatTime(b.start)} – ${formatTime(b.end)}`}
            >
              <strong>{b.label}</strong>
              {height >= 34 && (
                <span>
                  {formatTime(b.start)}
                  {!compact && ` – ${formatTime(b.end)}`}
                </span>
              )}
              {!compact && b.detail && height >= 52 && <span>{b.detail}</span>}
            </div>
          )
        })}

      {nowMinutes !== null && nowMinutes >= from && nowMinutes <= to && (
        <div className="now-line" style={{ top: (nowMinutes - from) * pxPerMin }} />
      )}
    </div>
  )
}
