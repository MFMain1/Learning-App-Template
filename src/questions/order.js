/**
 * Question type "order": tap the lines in the right order (the steps of an argument or a process,
 * or people and events in time). The JSON lists them in the right order; the app shuffles them.
 *
 * JSON: { id, type: 'order', prompt, items: [{ text, why? }] (3 to 7, in the right order),
 *         accept?: [[1, 0, 2, 3]], explanation, sanity?, equations? | plan? }
 *   accept: other orders that are also right, each a full list of item indexes.
 *   why: one line shown with the item once the question is answered (a date, or what it rests on).
 */
import { seededOrder } from '../utils/shuffle.js'

const str = (v) => typeof v === 'string' && v.trim().length > 0
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])

/** Every order that counts as right, the one in the JSON first. */
export const rightOrders = (s) => [s.items.map((_, i) => i), ...(s.accept ?? [])]

/** The right order that matches the most places of the given one, so feedback marks as little as possible. */
export function closestOrder(s, given = []) {
  const hits = (o) => o.filter((x, i) => x === given[i]).length
  return rightOrders(s).reduce((best, o) => (hits(o) > hits(best) ? o : best))
}

/** A shuffled order for the seed that is never already a right one. */
export function shuffledItems(s, seed) {
  for (let k = 0; k < 20; k++) {
    const order = seededOrder(k ? `${seed}|${k}` : seed, s.items.length)
    if (!rightOrders(s).some((o) => same(o, order))) return order
  }
  return s.items.map((_, i) => i).reverse()
}


export default {
  needsPlan: () => false,
  timed: false,

  check(s, err) {
    if (!str(s.prompt)) err('order needs "prompt"')
    if (!str(s.explanation)) err('order needs "explanation"')
    if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 7) return err('order needs "items", 3 to 7 of { text } in the right order')
    s.items.forEach((it, i) => {
      if (!str(it?.text)) err(`items[${i}] needs "text"`)
      if (it?.why !== undefined && !str(it.why)) err(`items[${i}]: "why" must be text`)
    })
    if (new Set(s.items.map((it) => it?.text)).size < s.items.length) err('two items have the same text, so their order cannot be told apart')
    if (s.accept === undefined) return
    const n = s.items.length
    const whole = (o) => Array.isArray(o) && o.length === n && s.items.every((_, i) => o.includes(i))
    if (!Array.isArray(s.accept) || !s.accept.every(whole)) return err(`"accept" must be a list of other right orders, each with every index from 0 to ${n - 1} once`)
    if (new Set(rightOrders(s).map(String)).size <= s.accept.length) err('"accept" repeats an order (the order of "items" already counts)')
  },

  /** response: { order: [item index per place] } */
  isRight: (s, r) => Array.isArray(r?.order) && rightOrders(s).some((o) => same(o, r.order)),

  explanation: (s) => s.explanation ?? '',
}
