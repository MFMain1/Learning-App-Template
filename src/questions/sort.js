/**
 * Question type "sort": put every line in its group by tapping one of the group buttons under it.
 * The groups are the question's own (conclusion, stated reason, hidden assumption; given, wanted,
 * not needed). It counts as right when every line is in the right group.
 *
 * JSON: { id, type: 'sort', prompt, groups: [2 to 4 names], items: [{ text, group, why }] (3 to 8),
 *         explanation, sanity?, equations? | plan? }
 *   group: index into groups. why: one line shown with the item once the question is answered.
 */
const str = (v) => typeof v === 'string' && v.trim().length > 0

export default {
  needsPlan: () => false,
  timed: false,

  check(s, err) {
    if (!str(s.prompt)) err('sort needs "prompt"')
    if (!str(s.explanation)) err('sort needs "explanation"')
    if (!Array.isArray(s.groups) || s.groups.length < 2 || s.groups.length > 4 || !s.groups.every(str)) return err('sort needs "groups", 2 to 4 names')
    if (new Set(s.groups).size < s.groups.length) err('two "groups" have the same name')
    if (!Array.isArray(s.items) || s.items.length < 3 || s.items.length > 8) return err('sort needs "items", 3 to 8 of { text, group, why }')
    s.items.forEach((it, i) => {
      if (!str(it?.text)) err(`items[${i}] needs "text"`)
      if (!str(it?.why)) err(`items[${i}] needs "why" (one line on why it belongs there)`)
      if (!Number.isInteger(it?.group) || !s.groups[it.group]) err(`items[${i}]: "group" must be the index of a group`)
    })
    if (new Set(s.items.map((it) => it?.group)).size < 2) err('every item is in the same group, so there is nothing to sort')
  },

  /** response: { placed: [group index per item] } */
  isRight: (s, r) => s.items.every((it, i) => r?.placed?.[i] === it.group),

  explanation: (s) => s.explanation ?? '',
}
