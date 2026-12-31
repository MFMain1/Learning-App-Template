import { useState } from 'react'
import { ListOrdered } from 'lucide-react'
import { RichText } from '../ui/MathText.jsx'
import TapQuestion, { MarkedLine, MarkedLines } from './TapQuestion.jsx'
import { closestOrder, shuffledItems } from '../../questions/order.js'
import { useReport } from '../../utils/draft.js'
import { daySeed } from '../../utils/shuffle.js'

/**
 * Put the lines in order (src/questions/order.js): tap them one after another. A tapped line takes
 * the first open place; tapping it again takes it back and leaves its place open for another line.
 */
export default function OrderCard(props) {
  const { step, saved = null, onProgress } = props
  const [places, setPlaces] = useState(() => saved?.places ?? step.items.map(() => null))
  const [pool] = useState(() => shuffledItems(step, `${step.id}|${daySeed()}`))
  useReport({ places }, onProgress)
  const response = { order: places }
  const open = places.indexOf(null) // the place the next tap fills, or -1
  const lastPlaced = places.findLastIndex((x) => x !== null)

  const place = (i) => setPlaces((p) => p.map((x, k) => (k === p.indexOf(null) ? i : x)))
  const takeBack = (at) => setPlaces((p) => p.map((x, k) => (k === at ? null : x)))

  return (
    <TapQuestion card={props} icon={ListOrdered} label="Put in order" color="text-orange-300" response={response} ready={open < 0}>
      {(checked) =>
        checked ? (
          <OrderReview step={step} response={response} />
        ) : (
          <>
            <p className="mb-2 text-sm text-slate-400">Tap the lines in order. Tap a placed line to take it back.</p>
            <ol className="space-y-2">
              {places.slice(0, Math.max(open, lastPlaced) + 1).map((i, at) =>
                i === null ? (
                  <li key={`open-${at}`} className={`flex min-h-12 items-center gap-3 rounded-2xl border border-dashed px-3 text-sm ${at === open ? 'border-accent-400/60 text-slate-300' : 'border-white/15 text-slate-500'}`}>
                    <Place n={at + 1} /> {at === open ? 'The next line you tap goes here' : 'Open'}
                  </li>
                ) : (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => takeBack(at)}
                      className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-accent-400/60 bg-accent-400/10 px-3 py-2.5 text-left text-[15px] leading-snug text-white transition active:scale-[0.99]"
                    >
                      <Place n={at + 1} on />
                      <RichText text={step.items[i].text} />
                    </button>
                  </li>
                ),
              )}
            </ol>
            {open >= 0 && (
              <ul className="mt-4 space-y-2" aria-label="Lines to place">
                {pool
                  .filter((i) => !places.includes(i))
                  .map((i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => place(i)}
                        className="flex min-h-12 w-full items-center rounded-2xl border border-white/10 bg-ink-800 px-4 py-2.5 text-left text-[15px] leading-snug text-slate-200 transition active:scale-[0.99]"
                      >
                        <RichText text={step.items[i].text} />
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </>
        )
      }
    </TapQuestion>
  )
}

function Place({ n, on = false }) {
  return <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${on ? 'bg-accent-400 text-ink-950' : 'bg-white/10 text-slate-300'}`}>{n}</span>
}

/** The right order after checking, with the places that were off, also shown in the exam review. */
export function OrderReview({ step, response }) {
  const given = response?.order ?? []
  const order = closestOrder(step, given)
  const hits = order.filter((i, at) => given[at] === i).length
  return (
    <MarkedLines title={hits === order.length ? 'All in the right order' : `The right order. You had ${hits} of ${order.length} in place`}>
      {order.map((i, at) => {
        const had = given.indexOf(i)
        const right = had === at
        return <MarkedLine key={i} mark={right ? 'right' : 'wrong'} badge={`${at + 1}`} text={step.items[i].text} given={right ? null : had < 0 ? 'You left it out' : `You had it at ${had + 1}`} why={step.items[i].why} />
      })}
    </MarkedLines>
  )
}
