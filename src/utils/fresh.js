/**
 * fresh.js: fresh numbers. A question with a "fresh" block is a pattern instead of one fixed
 * problem: every time it is asked, the app draws new numbers that fit its rules and fills them in.
 *
 *   "fresh": {
 *     "numbers": { "a": [12, 89], "b": { "from": 10, "to": 90, "step": 10 }, "c": { "oneOf": [5, 25, 50] } },
 *     "let": { "sum": "a + b" },            worked out from the numbers, in order (optional)
 *     "where": ["a % 10 + b % 10 >= 10"]    rules the numbers must meet, all of them (optional)
 *   },
 *   "prompt": "What is {{a}} + {{b}}?",
 *   "answer": "{{sum}}"
 *
 * Any text in the question can hold {{expression}}, or {{expression:2}} for two decimals.
 * "answer", "accept" and "tolerance" become numbers. Expressions know + - * / % ^, comparisons,
 * && and ||, brackets, and the functions in FUNCTIONS. They are read by the small parser below,
 * never run as code.
 *
 * The draw depends only on a seed (session, question, place in the queue), so closing the app and
 * coming back shows the same problem. The question id stays the same whatever the numbers are, so
 * spaced review schedules the skill. Plain JavaScript: the content check loads it in Node.
 */
import { hash, rng } from './shuffle.js'

const MAX_TRIES = 2000 // draws before giving up on "where" (the content check makes sure it never gets near)

const gcd = (a, b) => (Math.abs(b) < 1e-9 ? Math.abs(a) : gcd(b, a % b))
export const FUNCTIONS = {
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  floor: (x) => Math.floor(tidy(x)),
  ceil: (x) => Math.ceil(tidy(x)),
  round: (x, to = 1) => Math.round(tidy(x / to)) * to,
  sqrt: Math.sqrt,
  gcd,
}

/** Removes floating point dust: 0.1 + 0.2 is 0.3. */
export const tidy = (x) => Math.round(x * 1e9) / 1e9 + 0

/* ---------------- expressions ---------------- */

const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z][A-Za-z0-9]*)|(<=|>=|==|!=|&&|\|\||[-+*/%^()<>,]))/y

function tokenize(src) {
  const out = []
  TOKEN.lastIndex = 0
  while (src.slice(TOKEN.lastIndex).trim()) {
    const at = TOKEN.lastIndex
    const m = TOKEN.exec(src)
    if (!m) throw new Error(`cannot read "${src.slice(at).trim()}" in "${src}"`)
    out.push(m[1] !== undefined ? { num: Number(m[1]) } : m[2] !== undefined ? { name: m[2] } : { op: m[3] })
  }
  return out
}

const same = (a, b) => Math.abs(a - b) < 1e-9
const OPS = {
  '||': (a, b) => (a || b ? 1 : 0),
  '&&': (a, b) => (a && b ? 1 : 0),
  '==': (a, b) => (same(a, b) ? 1 : 0),
  '!=': (a, b) => (same(a, b) ? 0 : 1),
  '<=': (a, b) => (a < b || same(a, b) ? 1 : 0),
  '>=': (a, b) => (a > b || same(a, b) ? 1 : 0),
  '<': (a, b) => (a < b && !same(a, b) ? 1 : 0),
  '>': (a, b) => (a > b && !same(a, b) ? 1 : 0),
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a - b * Math.floor(tidy(a / b)),
}
const LEVELS = [['||'], ['&&'], ['==', '!=', '<=', '>=', '<', '>'], ['+', '-'], ['*', '/', '%']]

/** Turns an expression into { run(vars), names }. Throws with a readable message when it is malformed. */
function parse(src) {
  const tokens = tokenize(src)
  const names = new Set()
  let i = 0
  const isOp = (op) => tokens[i]?.op === op
  const need = (op) => {
    if (!isOp(op)) throw new Error(`missing "${op}" in "${src}"`)
    i++
  }
  const binary = (level) => {
    if (level === LEVELS.length) return unary()
    let left = binary(level + 1)
    while (LEVELS[level].includes(tokens[i]?.op)) {
      const fn = OPS[tokens[i++].op]
      const a = left
      const b = binary(level + 1)
      left = (v) => fn(a(v), b(v))
    }
    return left
  }
  const unary = () => {
    if (isOp('-')) {
      i++
      const x = unary()
      return (v) => -x(v)
    }
    const base = atom()
    if (!isOp('^')) return base
    i++
    const power = unary()
    return (v) => base(v) ** power(v)
  }
  const atom = () => {
    const t = tokens[i++]
    if (t?.num !== undefined) return () => t.num
    if (t?.op === '(') {
      const x = binary(0)
      need(')')
      return x
    }
    if (t?.name === undefined) throw new Error(`"${src}" is not a complete expression`)
    if (!isOp('(')) {
      names.add(t.name)
      return (v) => v[t.name]
    }
    if (!Object.hasOwn(FUNCTIONS, t.name)) throw new Error(`"${t.name}" is not a function (use one of: ${Object.keys(FUNCTIONS).join(', ')})`)
    i++
    const args = [binary(0)]
    while (isOp(',')) {
      i++
      args.push(binary(0))
    }
    need(')')
    return (v) => FUNCTIONS[t.name](...args.map((a) => a(v)))
  }
  const run = binary(0)
  if (i < tokens.length) throw new Error(`"${src}" has something left over at the end`)
  return { run, names }
}

const cache = new Map()
export function expression(src) {
  if (!cache.has(src)) cache.set(src, parse(String(src)))
  return cache.get(src)
}

/* ---------------- drawing the numbers ---------------- */

/** Every value a number can take: [lo, hi], { from, to, step } or { oneOf }. */
export function valuesOf(range) {
  if (Array.isArray(range?.oneOf)) return { count: range.oneOf.length, at: (i) => range.oneOf[i] }
  const [from, to, step = 1] = Array.isArray(range) ? range : [range?.from, range?.to, range?.step]
  return { count: Math.floor(tidy((to - from) / step)) + 1, at: (i) => tidy(from + i * step) }
}

/** Draws numbers that fit the rules. ok is false only when no try met "where". */
export function drawNumbers(fresh, seed) {
  const rand = rng(hash(String(seed)))
  let vars
  for (let tries = 1; tries <= MAX_TRIES; tries++) {
    vars = {}
    for (const [name, range] of Object.entries(fresh.numbers)) {
      const { count, at } = valuesOf(range)
      vars[name] = at(Math.floor(rand() * count))
    }
    for (const [name, src] of Object.entries(fresh.let ?? {})) vars[name] = tidy(expression(src).run(vars))
    if ((fresh.where ?? []).every((src) => expression(src).run(vars))) return { vars, tries, ok: true }
  }
  return { vars, tries: MAX_TRIES, ok: false }
}

/* ---------------- filling the question in ---------------- */

export const SLOT = /\{\{([^{}]+?)(?::(\d))?\}\}/g
const ONE_SLOT = /^\{\{([^{}]+?)\}\}$/
const NUMBER_KEYS = new Set(['answer', 'accept', 'tolerance'])
/** Never filled in: ids and references, and derivations, which are about symbols. */
const FIXED_KEYS = new Set(['id', 'type', 'kind', 'eq', 'move', 'equations', 'derive'])

/** 1234.5 as "1,234.5". Inside math the comma is written {,} so no gap opens after it. */
function show(value, places, math) {
  const [whole, decimals] = (places === undefined ? String(tidy(value)) : value.toFixed(places)).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, math ? '{,}' : ',')
  return decimals ? `${grouped}.${decimals}` : grouped
}

const fillText = (text, vars) =>
  text
    .split('$')
    .map((part, i) => part.replace(SLOT, (_, src, places) => show(expression(src).run(vars), places === undefined ? undefined : Number(places), i % 2 === 1)))
    .join('$')

function fill(node, vars, key) {
  if (typeof node === 'string') {
    const slot = NUMBER_KEYS.has(key) && node.match(ONE_SLOT)
    return slot ? tidy(expression(slot[1]).run(vars)) : fillText(node, vars)
  }
  if (Array.isArray(node)) return node.map((x) => fill(x, vars, key))
  if (!node || typeof node !== 'object') return node
  return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, FIXED_KEYS.has(k) ? v : fill(v, vars, k)]))
}

/** The question with numbers drawn for this seed. A question without "fresh" comes back untouched. */
export function freshStep(step, seed) {
  if (!step?.fresh) return step
  const { fresh, ...rest } = step
  return fill(rest, drawNumbers(fresh, seed).vars)
}

/**
 * The question as asked at this place in a session. A lesson repeated, a review on another day, an
 * exam taken again and a missed question coming back all get new numbers; a reload does not.
 */
export const stepInSession = (step, session, index) => freshStep(step, step?.fresh ? `${session.startedAt}|${step.id}|${index}` : null)
