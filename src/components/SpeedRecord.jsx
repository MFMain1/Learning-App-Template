import { useState } from 'react'
import { ChevronDown, ListChecks } from 'lucide-react'
import { skills, checkSkills } from '../utils/practice.js'
import { byDay, checksIn, currentForm, isAccurate, secondsText, skillHistory } from '../utils/speed.js'
import { dayKey, daysBetween } from '../utils/storage.js'
import { formatDate } from '../utils/format.js'

/**
 * Speed and accuracy on the Progress tab: the first skill check against the latest one, then every
 * practiced skill with its form now, its first day, and a chart by day behind a tap.
 */
export default function SpeedRecord({ save, onStartCheck }) {
  const records = skillHistory(save.history)
  const checks = checksIn(save.history)
  const practiced = skills.filter((s) => records[s.id])

  return (
    <section className="mt-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Speed and accuracy</h2>
      {checkSkills.length > 0 && <Checks checks={checks} onStartCheck={onStartCheck} />}
      {practiced.length > 0 ? (
        <ul className="mt-2 divide-y divide-white/5 rounded-2xl border border-white/5 bg-ink-800 px-4">
          {practiced.map((s) => (
            <SkillRow key={s.id} skill={s} records={records[s.id]} />
          ))}
        </ul>
      ) : (
        checkSkills.length === 0 && <p className="mt-2 rounded-2xl bg-ink-800 p-4 text-sm text-slate-400">Play a sprint from Home and each skill shows up here with its speed and accuracy.</p>
      )}
    </section>
  )
}

function Checks({ checks, onStartCheck }) {
  const first = checks[0]
  const last = checks.at(-1)
  return (
    <div className="mt-2 rounded-2xl border border-white/5 bg-ink-800 p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-accent-300">
        <ListChecks size={14} /> Skill check
      </div>
      {!first ? (
        <p className="mt-2 text-sm leading-relaxed text-slate-300">Take it once before you start, so the app can show how far you have come.</p>
      ) : (
        <table className="mt-2 w-full text-left text-sm tabular-nums">
          <thead className="text-xs text-slate-400">
            <tr>
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 text-right font-medium">Right</th>
              <th className="py-1 text-right font-medium">Typical answer</th>
            </tr>
          </thead>
          <tbody>
            {(checks.length > 1 ? [first, last] : [first]).map((c, i) => (
              <tr key={c.at} className={i === 1 || checks.length === 1 ? 'font-semibold text-white' : 'text-slate-300'}>
                <td className="py-1">
                  {formatDate(c.at)} <span className="text-xs font-normal text-slate-400">{i === 0 ? 'first' : 'latest'}</span>
                </td>
                <td className="py-1 text-right">
                  {c.right} of {c.answered}
                </td>
                <td className="py-1 text-right">{secondsText(c.seconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" onClick={onStartCheck} className="mt-3 min-h-12 w-full rounded-xl bg-ink-700 text-sm font-semibold text-white active:scale-[0.98]">
        {first ? 'Take the check again' : 'Take the skill check'}
      </button>
    </div>
  )
}

function SkillRow({ skill, records }) {
  const [open, setOpen] = useState(false)
  const now = currentForm(records)
  const days = byDay(records, dayKey)
  const start = days.length > 1 ? days.find((d) => d.seconds != null) : null
  const accurate = isAccurate(now)
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-16 w-full items-center gap-3 py-3 text-left">
        <span className="min-w-0 flex-1 text-sm font-medium text-slate-100">
          {skill.name}
          <span className="mt-0.5 block text-xs font-normal text-slate-400">
            {now.right} of the last {now.answered} right
          </span>
        </span>
        <span className="shrink-0 text-right text-base font-semibold tabular-nums text-white">
          {secondsText(now.seconds)}
          {start && <span className="block text-xs font-normal text-slate-400">first day {secondsText(start.seconds)}</span>}
        </span>
        <ChevronDown size={16} className={`shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="pb-4">
          <p className="mb-3 text-xs leading-relaxed text-slate-300">
            {!accurate
              ? 'Accuracy first: at 9 of 10 right, a speed target appears here.'
              : now.seconds <= skill.par
                ? `On target: ${skill.par} s or faster, and accurate.`
                : `Accurate. The speed target is ${skill.par} s.`}
          </p>
          <SpeedChart days={days.filter((d) => d.seconds != null)} target={accurate ? skill.par : null} />
        </div>
      )}
    </li>
  )
}

const W = 320
const H = 150
const PAD = { left: 30, right: 12, top: 14, bottom: 22 }

/** A clean top for the seconds axis with two steps below it. */
function axisTop(max) {
  return [2, 4, 6, 8, 10, 12, 16, 20, 30, 40, 60, 100, 200, 400, 600].find((t) => t >= max) ?? Math.ceil(max / 200) * 200
}

/** Typical seconds per right answer by day of practice. Slide a finger across it to read any day. */
function SpeedChart({ days, target }) {
  const [picked, setPicked] = useState(null)
  if (!days.length) return <p className="text-sm text-slate-400">No right answers yet.</p>
  const at = days[picked ?? days.length - 1] ?? days.at(-1)
  const span = daysBetween(days[0].day, days.at(-1).day)
  const top = axisTop(Math.max(...days.map((d) => d.seconds), target ?? 0))
  const x = (d) => (span ? PAD.left + 6 + (daysBetween(days[0].day, d.day) / span) * (W - PAD.left - PAD.right - 12) : (PAD.left + W - PAD.right) / 2)
  const y = (s) => H - PAD.bottom - (s / top) * (H - PAD.top - PAD.bottom)
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    setPicked(days.reduce((best, d, i) => (Math.abs(x(d) - px) < Math.abs(x(days[best]) - px) ? i : best), 0))
  }
  return (
    <figure>
      <figcaption className="text-xs text-slate-400">
        <span className="block font-medium text-slate-300">Seconds per right answer, by day</span>
        <span className="mt-0.5 block tabular-nums" aria-live="polite">
          <span className="font-semibold text-white">{secondsText(at.seconds)}</span> · {at.right} of {at.answered} right · {formatDate(at.at)}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full"
        style={{ touchAction: 'pan-y' }}
        role="img"
        aria-label={`Seconds per right answer over ${days.length} ${days.length === 1 ? 'day' : 'days'} of practice, from ${secondsText(days[0].seconds)} to ${secondsText(days.at(-1).seconds)}`}
        onPointerDown={pick}
        onPointerMove={pick}
      >
        {[0, top / 2, top].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--color-ink-600)" strokeWidth="1" />
            <text x={PAD.left - 6} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="#94a3b8" className="tabular-nums">
              {t}
            </text>
          </g>
        ))}
        {target != null && (
          <>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(target)} y2={y(target)} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x={PAD.left + 4} y={y(target) + 12} fontSize="10" fill="#cbd5e1">
              Target {target} s
            </text>
          </>
        )}
        {picked != null && <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} stroke="#94a3b8" strokeWidth="1" />}
        <polyline points={days.map((d) => `${x(d)},${y(d.seconds)}`).join(' ')} fill="none" stroke="var(--color-accent-400)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {(days.length <= 12 ? days : [days[0], at, days.at(-1)]).map((d) => (
          <circle key={`${d.day}${d === at}`} cx={x(d)} cy={y(d.seconds)} r={d === at ? 5 : 4} fill="var(--color-accent-400)" stroke="var(--color-ink-800)" strokeWidth="2" />
        ))}
        <text x={span ? PAD.left : W / 2} y={H - 6} textAnchor={span ? 'start' : 'middle'} fontSize="10" fill="#94a3b8">
          {formatDate(days[0].at)}
        </text>
        {span > 0 && (
          <text x={W - PAD.right} y={H - 6} textAnchor="end" fontSize="10" fill="#94a3b8">
            {formatDate(days.at(-1).at)}
          </text>
        )}
      </svg>
      {days.length === 1 && <p className="text-xs text-slate-400">One day so far. The line starts on your second day of practice.</p>}
      {days.length > 1 && (
        <details className="mt-1 text-xs text-slate-300">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium text-slate-400">Show the numbers</summary>
          <table className="w-full text-left tabular-nums">
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-white/5">
                  <td className="py-1.5">{formatDate(d.at)}</td>
                  <td className="py-1.5 text-right">
                    {d.right} of {d.answered} right
                  </td>
                  <td className="py-1.5 text-right font-semibold text-white">{secondsText(d.seconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  )
}
