import { useCallback, useEffect, useRef, useState } from 'react'
import { CircleCheck, CircleX } from 'lucide-react'
import { RichText } from '../ui/MathText.jsx'
import StepFrame, { Feedback, PrimaryButton, StepChip } from './StepFrame.jsx'
import { QUESTION_RULES } from '../../questions/rules.js'
import { labels } from '../../utils/subject.js'

/**
 * Frame for the question types answered by tapping lines (sort, order, spot): the prompt, the
 * sheet entries, the lines, and the Check button with its feedback. The type's own isRight()
 * decides whether the answer is right.
 *
 * card: the props every question card gets (see src/questions/index.js).
 * response: the answer so far. ready: whether it can be checked.
 * children(checked): the lines, before and after checking. An exam never shows them checked.
 */
export default function TapQuestion({ card, icon, label, color, response, ready, children }) {
  const { step, exam = false, onAnswer, onContinue, xpFor, getPausedMs = () => 0, chipPrefix = null, note = null, aside = null } = card
  const name = labels.questions?.[step.type] ?? label
  const [result, setResult] = useState(null)
  const [startedAt] = useState(() => performance.now())
  // Only sheet time from after this card appeared comes off its clock.
  const [pausedBefore] = useState(() => getPausedMs())
  const activeMs = useCallback(() => Math.max(0, performance.now() - startedAt - (getPausedMs() - pausedBefore)), [startedAt, getPausedMs, pausedBefore])
  const checked = !!result && !exam
  const linesRef = useRef(null)

  // The feedback covers the lower part of the screen, so bring the marked lines to the top.
  useEffect(() => {
    if (checked) linesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [checked])

  const check = () => {
    const seconds = activeMs() / 1000
    const correct = QUESTION_RULES[step.type].isRight(step, response)
    const res = { correct, seconds, response, xp: exam ? 0 : xpFor({ correct, seconds, type: step.type }) }
    setResult(res)
    onAnswer(res)
  }

  return (
    <StepFrame
      footer={
        <>
          {checked && <Feedback correct={result.correct} explanation={step.explanation} xp={result.xp} sanity={step.sanity} note={note} />}
          {checked ? (
            <PrimaryButton tone={result.correct ? 'good' : 'retry'} onClick={() => onContinue()}>
              Continue
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={check} disabled={!ready || !!result}>
              {exam ? 'Submit answer' : 'Check'}
            </PrimaryButton>
          )}
        </>
      }
    >
      <StepChip icon={icon} label={chipPrefix ? `${chipPrefix} · ${name}` : name} color={color} />
      <p className="text-lg font-medium leading-relaxed text-white">
        <RichText text={step.prompt} />
      </p>
      {aside}
      <div ref={linesRef} className="mt-4 scroll-mt-2">
        {children(checked)}
      </div>
    </StepFrame>
  )
}

const MARKS = {
  right: { box: 'border-emerald-400/40 bg-emerald-400/[0.08]', badge: 'text-emerald-300', icon: <CircleCheck size={20} className="mt-0.5 shrink-0 text-emerald-300" aria-label="Right" /> },
  wrong: { box: 'border-amber-400/50 bg-amber-400/10', badge: 'text-emerald-300', icon: <CircleX size={20} className="mt-0.5 shrink-0 text-amber-300" aria-label="Not right" /> },
  plain: { box: 'border-white/10 bg-ink-800', badge: 'text-slate-400', icon: null },
}
MARKS.picked = { ...MARKS.wrong, badge: MARKS.plain.badge }

/**
 * One line of a checked answer. mark: 'right', 'wrong' (the badge gives the right group or place),
 * 'picked' (a wrong pick) or 'plain' (nothing to judge). given: what the learner had instead.
 * why: the reason, in one line.
 */
export function MarkedLine({ mark, badge = null, text, given = null, why }) {
  const m = MARKS[mark]
  return (
    <li className={`flex gap-3 rounded-2xl border p-3 ${m.box}`}>
      {m.icon}
      <div className="min-w-0 flex-1 text-[15px] leading-snug text-slate-100">
        {badge && <div className={`mb-0.5 text-xs font-semibold uppercase tracking-wide ${m.badge}`}>{badge}</div>}
        <RichText text={text} />
        {given && <div className="mt-1 text-sm font-semibold text-amber-200">{given}</div>}
        {why && (
          <div className="mt-1 text-sm leading-relaxed text-slate-300">
            <RichText text={why} />
          </div>
        )}
      </div>
    </li>
  )
}

export function MarkedLines({ title, children }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-slate-300">{title}</p>
      <ul className="space-y-2">{children}</ul>
    </div>
  )
}
