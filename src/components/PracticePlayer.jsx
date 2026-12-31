import { useEffect, useState } from 'react'
import { X, Timer, Zap, Target, Flame, Gauge, CircleCheck, RotateCcw } from 'lucide-react'
import Keypad from './ui/Keypad.jsx'
import { RichText } from './ui/MathText.jsx'
import StepFrame, { Feedback, PrimaryButton } from './steps/StepFrame.jsx'
import { ChoiceList } from './steps/DrillCard.jsx'
import { recordPractice } from '../utils/storage.js'
import { practice, openSkills, skillForms, makeProblem, sprintName } from '../utils/practice.js'
import { nextSkill, secondsText, skillRecord, stopwatch, summarize } from '../utils/speed.js'
import { parseAnswer, isRightNumber } from '../utils/answers.js'
import { formatDuration, pct } from '../utils/format.js'
import { QUESTION_RULES } from '../questions/rules.js'
import { XP } from '../utils/xp.js'

const LIMIT_MS = practice.seconds * 1000
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1)

/**
 * A sprint: fresh problems from the open skills, mixed, until the time is up. A right answer moves
 * straight on. A miss stops the clock and shows the answer and the method. The clock also stops
 * while the app is in the background. The problem on screen when time runs out does not count.
 *
 * A sprint never touches the resume point, so an unfinished lesson stays where it is. It is saved
 * when it ends, or when it is closed early after at least one answer.
 */
export default function PracticePlayer({ save, onExit, onAgain }) {
  const [skills] = useState(() => openSkills(save))
  const [before] = useState(() => skillForms(save)) // form going in, for "was" on the results screen
  const [startedAt] = useState(() => Date.now())
  const [watch] = useState(() => stopwatch())
  const [answers, setAnswers] = useState([]) // [{ skill, correct, seconds, prompt, answerText }]
  const [problem, setProblem] = useState(null) // { skill, step, from: clock when it appeared }
  const [input, setInput] = useState('')
  const [miss, setMiss] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [summary, setSummary] = useState(null)

  const running = !!problem && !miss && !summary

  const ask = (soFar) => {
    const skill = nextSkill(skills, before, soFar)
    const seen = new Set(soFar.map((a) => a.prompt))
    setProblem({ skill, step: makeProblem(skill, `${startedAt}|${soFar.length}`, seen), from: watch.ms() })
    setInput('')
    setMiss(false)
    watch.start()
  }

  const finish = (all) => {
    watch.pause()
    if (!all.length) return onExit()
    const right = all.filter((a) => a.correct).length
    const complete = watch.ms() >= LIMIT_MS
    const xp = right * XP.sprintRight + (complete ? XP.sprintComplete : 0)
    const out = recordPractice({ type: 'sprint', title: cap(sprintName), startedAt, durationSec: Math.min(watch.ms(), LIMIT_MS) / 1000, answers: all, xp })
    setSummary({ ...out, complete, answers: all, records: skillRecord(all) })
  }

  // The clock on screen, and the end of the sprint.
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const ms = watch.ms()
      setElapsed(ms)
      if (ms >= LIMIT_MS) finish(answers)
    }, 100)
    return () => clearInterval(id)
  })

  useEffect(() => {
    if (!running) return
    const onChange = () => (document.visibilityState === 'hidden' ? watch.pause() : watch.start())
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [running, watch])

  const answer = (correct) => {
    if (watch.ms() >= LIMIT_MS) return finish(answers)
    const { skill, step, from } = problem
    const all = [...answers, { skill: skill.id, correct, seconds: (watch.ms() - from) / 1000, prompt: step.prompt, answerText: QUESTION_RULES.drill.answerText(step) }]
    setAnswers(all)
    if (correct) return ask(all)
    watch.pause()
    setMiss(true)
  }

  const pick = (i) => {
    setInput(String(i)) // kept so a miss shows the choice made
    answer(i === problem.step.answer)
  }

  if (summary) return <Results summary={summary} skills={skills} before={before} onExit={onExit} onAgain={onAgain} />

  const right = answers.filter((a) => a.correct).length
  const left = Math.max(0, Math.ceil((LIMIT_MS - elapsed) / 1000))
  const step = problem?.step
  const hasChoices = Array.isArray(step?.choices)

  return (
    <div className="flex h-dvh flex-col bg-ink-900 pt-[env(safe-area-inset-top)]">
      <header className="px-3 pt-2 pb-2">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <button type="button" onClick={() => finish(answers)} aria-label={answers.length ? 'End the sprint now' : 'Close'} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-slate-300 active:bg-white/10">
            <X size={24} />
          </button>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-700" role="progressbar" aria-label="Time left" aria-valuenow={left} aria-valuemin={0} aria-valuemax={practice.seconds}>
            <div className="h-full rounded-full bg-accent-400" style={{ width: `${Math.max(0, 1 - elapsed / LIMIT_MS) * 100}%` }} />
          </div>
          <div className="w-14 shrink-0 text-right text-sm font-semibold tabular-nums text-slate-200">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </div>
          <div key={right} className={`flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-1.5 text-sm font-semibold tabular-nums text-emerald-200 ${right ? 'animate-pop-in' : ''}`} aria-live="polite" aria-label={`${right} right`}>
            <CircleCheck size={14} /> {right}
          </div>
        </div>
      </header>

      {!problem ? (
        <Ready count={skills.length} onStart={() => ask([])} />
      ) : (
        <StepFrame
          key={answers.length - (miss ? 1 : 0)}
          keypad={!hasChoices && !miss}
          footer={
            miss ? (
              <>
                <Feedback correct={false} answerText={answers.at(-1).answerText} explanation={step.shortcut} xp={0} note="The clock is stopped. Take your time." />
                <PrimaryButton tone="retry" onClick={() => ask(answers)}>
                  Next problem
                </PrimaryButton>
              </>
            ) : hasChoices ? null : (
              <Keypad value={input} onChange={setInput} unit={step.unit} placeholder="Type your answer" ready={Number.isFinite(parseAnswer(input))} onCheck={() => answer(isRightNumber(step, parseAnswer(input)))} />
            )
          }
        >
          <p className={`font-semibold text-white ${step.prompt.length <= 18 ? 'pt-10 text-center text-4xl' : 'pt-4 text-xl leading-relaxed'}`}>
            <RichText text={step.prompt} />
          </p>
          {miss && !hasChoices && <p className={`mt-3 text-sm text-slate-400 ${step.prompt.length <= 18 ? 'text-center' : ''}`}>You answered {input}</p>}
          {hasChoices && (
            <div className="mt-6">
              <ChoiceList choices={step.choices} selected={miss ? Number(input) : null} onSelect={(i) => pick(i)} locked={miss} answer={step.answer} seed={`${startedAt}|${answers.length - (miss ? 1 : 0)}`} />
            </div>
          )}
        </StepFrame>
      )}
    </div>
  )
}

function Ready({ count, onStart }) {
  return (
    <>
      <div className="scroll-area flex-1 px-5 pt-4">
        <div className="animate-pop-in mx-auto max-w-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-400/15 text-accent-300">
            <Timer size={30} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">{cap(sprintName)}</h1>
          <ul className="mt-5 space-y-2 text-[15px] leading-relaxed text-slate-200">
            <li>· Fresh problems from {count === 1 ? 'one skill' : `${count} skills, mixed`}. Choose the method, then answer.</li>
            <li>· A right answer moves straight on.</li>
            <li>· A miss stops the clock and shows you how it is done.</li>
            <li>· Accuracy first. Speed comes with practice.</li>
          </ul>
        </div>
      </div>
      <div className="px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
        <PrimaryButton onClick={onStart}>Start</PrimaryButton>
      </div>
    </>
  )
}

function Tile({ icon: Icon, color, label, value }) {
  return (
    <div className="rounded-2xl bg-ink-800 p-3 text-left">
      <div className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
        <Icon size={14} /> {label}
      </div>
      <div className="mt-1 text-xl font-bold text-white">{value}</div>
    </div>
  )
}

function Results({ summary, skills, before, onExit, onAgain }) {
  const { entry, streak, complete, answers, records } = summary
  const { seconds } = summarize(Object.values(records))
  const missed = answers.filter((a) => !a.correct)
  return (
    <div className="flex h-dvh flex-col bg-ink-900 pt-[env(safe-area-inset-top)]">
      <div className="scroll-area flex-1 px-5 pt-8 pb-4">
        <div className="animate-pop-in mx-auto max-w-md">
          <div className="text-center">
            <h1 className="text-lg font-semibold text-slate-300">{complete ? 'Sprint complete' : 'Sprint ended early'}</h1>
            <div className="mt-2 text-6xl font-bold text-white">{entry.correct}</div>
            <p className="mt-1 text-sm text-slate-400">
              right of {entry.total} in {formatDuration(entry.durationSec)}
            </p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Tile icon={Gauge} color="text-accent-300" label="Typical right answer" value={secondsText(seconds)} />
            <Tile icon={Target} color="text-emerald-300" label="Accuracy" value={pct(entry.accuracy)} />
            <Tile icon={Zap} color="text-amber-300" label="XP earned" value={`+${entry.xp}`} />
            <Tile icon={Flame} color="text-orange-300" label="Streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} />
          </div>

          <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">By skill</h2>
          <ul className="mt-2 divide-y divide-white/5 rounded-2xl bg-ink-800 px-4">
            {skills
              .filter((s) => records[s.id])
              .map((s) => {
                const now = summarize([records[s.id]])
                const was = before[s.id]?.seconds
                return (
                  <li key={s.id} className="flex items-baseline justify-between gap-3 py-3 text-sm">
                    <span className="min-w-0 text-slate-200">
                      {s.name}
                      <span className="block text-xs text-slate-400">
                        {now.right} of {now.answered} right
                      </span>
                    </span>
                    <span className="shrink-0 text-right font-semibold tabular-nums text-white">
                      {secondsText(now.seconds)}
                      {was != null && <span className="block text-xs font-normal text-slate-400">usually {secondsText(was)}</span>}
                    </span>
                  </li>
                )
              })}
          </ul>

          {missed.length > 0 && (
            <>
              <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">Missed</h2>
              <ul className="mt-2 divide-y divide-white/5 rounded-2xl bg-ink-800 px-4">
                {missed.map((a, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 py-3 text-sm text-slate-200">
                    <RichText text={a.prompt} />
                    <RichText text={a.answerText} className="shrink-0 font-semibold text-white" />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="space-y-2 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
        <PrimaryButton onClick={onExit}>Done</PrimaryButton>
        <PrimaryButton tone="quiet" onClick={onAgain}>
          <RotateCcw size={18} /> Go again
        </PrimaryButton>
      </div>
    </div>
  )
}
