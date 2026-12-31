import { useState } from 'react'
import { ScanSearch } from 'lucide-react'
import { RichText } from '../ui/MathText.jsx'
import TapQuestion, { MarkedLine, MarkedLines } from './TapQuestion.jsx'
import { useReport } from '../../utils/draft.js'

/** Find the one line that is weak, wrong or risky (src/questions/spot.js): tap it. */
export default function SpotCard(props) {
  const { step, saved = null, onProgress } = props
  const [choice, setChoice] = useState(saved?.choice ?? null)
  useReport({ choice }, onProgress)
  const response = { choice }

  return (
    <TapQuestion card={props} icon={ScanSearch} label="Find the weak step" color="text-rose-300" response={response} ready={choice !== null}>
      {(checked) =>
        checked ? (
          <SpotReview step={step} response={response} />
        ) : (
          <ol className="space-y-2">
            {step.lines.map((l, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={choice === i}
                  onClick={() => setChoice(i)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] leading-snug transition active:scale-[0.99] ${
                    choice === i ? 'border-accent-400/70 bg-accent-400/10 text-white' : 'border-white/10 bg-ink-800 text-slate-200'
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{i + 1}</span>
                  <RichText text={l.text} />
                </button>
              </li>
            ))}
          </ol>
        )
      }
    </TapQuestion>
  )
}

/** Every line with its reason after checking, the one to find marked; also shown in the exam review. */
export function SpotReview({ step, response }) {
  const found = response?.choice === step.answer
  return (
    <MarkedLines title={found ? `You found it: line ${step.answer + 1}` : `The one to find is line ${step.answer + 1}`}>
      {step.lines.map((l, i) => {
        const picked = response?.choice === i
        const mark = i === step.answer ? 'right' : picked ? 'picked' : 'plain'
        return <MarkedLine key={i} mark={mark} badge={`Line ${i + 1}`} text={l.text} given={mark === 'picked' ? 'You picked this one' : null} why={l.why} />
      })}
    </MarkedLines>
  )
}
