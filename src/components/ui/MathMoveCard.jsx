import { RichText, Statement } from './MathText.jsx'
import { mathMoveGroups } from '../../utils/mathMoves.js'
import { labels, SkillsIcon } from '../../utils/subject.js'

/**
 * One math move: what the step is, the rule, why it is allowed and a tiny worked example. The rule
 * and the example are TeX (rule, example) or plain words (ruleText, exampleText).
 * Shown as a hint inside a guided derivation and listed on the Math moves tab.
 */
export default function MathMoveCard({ move, compact = false }) {
  if (!move) return null
  const example = (move.exampleText ?? move.example ?? []).map((line) => (move.exampleText ? { text: line } : { tex: line }))
  return (
    <div className={`rounded-2xl border border-fuchsia-400/25 bg-fuchsia-400/[0.07] ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-fuchsia-300">
        <SkillsIcon size={13} /> {labels.skills.item}
      </div>
      <div className="mt-0.5 text-[15px] font-semibold text-white">{move.name}</div>
      <Statement tex={move.rule} text={move.ruleText} display className="text-white [&_.katex-display]:my-1.5" textClassName="my-1.5 block text-[15px] font-medium leading-relaxed text-white" />
      <p className="text-sm leading-relaxed text-slate-200">
        <RichText text={move.plain} />
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
        <span className="font-semibold text-slate-300">{labels.skills.why ?? 'Why it is allowed'}: </span>
        <RichText text={move.why} />
      </p>
      {example.length > 0 && (
        <div className="mt-2 rounded-xl bg-ink-900/60 px-3 py-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Example</div>
          {example.map((line, i) => (
            <Statement key={i} {...line} display className="text-slate-100 [&_.katex-display]:my-0.5" textClassName="block py-1 text-sm leading-relaxed text-slate-100" />
          ))}
        </div>
      )}
    </div>
  )
}

/** The Math moves tab: every refresher, grouped, available any time. */
export function MathMovesList() {
  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-ink-800 p-4 text-sm leading-relaxed text-slate-300">
        {labels.skills.intro}
      </p>
      {mathMoveGroups.map((g) => (
        <section key={g.id}>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{g.title}</div>
          <div className="mt-2 space-y-2">
            {g.moves.map((m) => (
              <MathMoveCard key={m.id} move={m} compact />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
