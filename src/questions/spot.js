/**
 * Question type "spot": numbered lines (an argument, a worked solution, a plan), and one of them
 * is the one to find: the weak step, the error, the risk. Tap it. The lines keep their order.
 *
 * JSON: { id, type: 'spot', prompt, lines: [{ text, why }] (3 to 7), answer, explanation, sanity?,
 *         equations? | plan? }
 *   answer: index of the line to find. why: one line per line, shown once the question is
 *   answered: what is wrong with the one to find, and why each of the others holds.
 */
const str = (v) => typeof v === 'string' && v.trim().length > 0

export default {
  needsPlan: () => false,
  timed: false,

  check(s, err) {
    if (!str(s.prompt)) err('spot needs "prompt"')
    if (!str(s.explanation)) err('spot needs "explanation"')
    if (!Array.isArray(s.lines) || s.lines.length < 3 || s.lines.length > 7) return err('spot needs "lines", 3 to 7 of { text, why }')
    s.lines.forEach((l, i) => {
      if (!str(l?.text)) err(`lines[${i}] needs "text"`)
      if (!str(l?.why)) err(`lines[${i}] needs "why" (one line on why it holds or fails)`)
    })
    if (!Number.isInteger(s.answer) || !s.lines[s.answer]) err('"answer" must be the index of a line')
  },

  /** response: { choice: line index } */
  isRight: (s, r) => r?.choice === s.answer,

  explanation: (s) => s.explanation ?? '',
}
