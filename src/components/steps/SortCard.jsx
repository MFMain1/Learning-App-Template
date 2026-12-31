import { useState } from 'react'
import { Rows3 } from 'lucide-react'
import { RichText } from '../ui/MathText.jsx'
import TapQuestion, { MarkedLine, MarkedLines } from './TapQuestion.jsx'
import { useReport } from '../../utils/draft.js'
import { daySeed, seededOrder } from '../../utils/shuffle.js'

/** Sort the lines into groups (src/questions/sort.js): tap a group button under every line. */
export default function SortCard(props) {
  const { step, saved = null, onProgress } = props
  const [placed, setPlaced] = useState(() => saved?.placed ?? step.items.map(() => null))
  const [order] = useState(() => seededOrder(`${step.id}|${daySeed()}`, step.items.length))
  useReport({ placed }, onProgress)
  const response = { placed }
  const left = placed.filter((g) => g === null).length

  return (
    <TapQuestion card={props} icon={Rows3} label="Sort the lines" color="text-teal-300" response={response} ready={left === 0}>
      {(checked) =>
        checked ? (
          <SortReview step={step} response={response} order={order} />
        ) : (
          <ul className="space-y-2">
            {order.map((i) => (
              <li key={i} className="rounded-2xl border border-white/10 bg-ink-800 p-3">
                <div id={`${step.id}-${i}`} className="text-[15px] leading-snug text-slate-100">
                  <RichText text={step.items[i].text} />
                </div>
                <div role="group" aria-labelledby={`${step.id}-${i}`} className={`mt-2.5 grid gap-1.5 ${step.groups.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  {step.groups.map((name, g) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={placed[i] === g}
                      onClick={() => setPlaced((p) => p.map((x, k) => (k === i ? g : x)))}
                      className={`min-h-11 rounded-xl border px-1.5 py-1 text-[13px] font-semibold leading-tight transition active:scale-[0.98] ${
                        placed[i] === g ? 'border-accent-400/70 bg-accent-400/15 text-white' : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </TapQuestion>
  )
}

/** The sorted lines after checking, also shown in the exam review. */
export function SortReview({ step, response, order = step.items.map((_, i) => i) }) {
  const given = response?.placed ?? []
  const hits = step.items.filter((it, i) => given[i] === it.group).length
  return (
    <MarkedLines title={`${hits} of ${step.items.length} in the right group`}>
      {order.map((i) => {
        const it = step.items[i]
        const right = given[i] === it.group
        return <MarkedLine key={i} mark={right ? 'right' : 'wrong'} badge={step.groups[it.group]} text={it.text} given={right ? null : `You said: ${step.groups[given[i]] ?? 'nothing'}`} why={it.why} />
      })}
    </MarkedLines>
  )
}
