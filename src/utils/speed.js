/**
 * speed.js: how fast and how accurate a skill is. Pure functions on plain data.
 *
 * A finished sprint or skill check keeps, in its history entry, one record per skill:
 *   skills: { "<skillId>": { n: problems answered, t: [seconds of each right answer] } }
 * Speed is the median of the right answers, so one long pause does not move it.
 */
const RECENT = 10 // answers that make up the current form of a skill
export const ACCURATE = 0.9 // right answers a skill needs before its speed counts

export function median(list) {
  if (!list.length) return null
  const s = [...list].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

const tenths = (x) => Math.round(x * 10) / 10

/** 4.12 as "4.1 s" */
export const secondsText = (x) => (x == null ? '–' : `${tenths(x).toFixed(1)} s`)

/** answers: [{ skill, correct, seconds }] to the per-skill record kept in the history. */
export function skillRecord(answers) {
  const out = {}
  for (const a of answers) {
    const r = (out[a.skill] ??= { n: 0, t: [] })
    r.n += 1
    if (a.correct) r.t.push(tenths(a.seconds))
  }
  return out
}

/** Accuracy and speed over a list of records: { answered, right, accuracy, seconds }. */
export function summarize(records) {
  const answered = records.reduce((n, r) => n + r.n, 0)
  const times = records.flatMap((r) => r.t)
  return { answered, right: times.length, accuracy: answered ? times.length / answered : null, seconds: median(times) }
}

/** skillId -> its records, oldest first: { at, type, n, t }. */
export function skillHistory(history) {
  const out = {}
  for (const h of history) {
    for (const [id, r] of Object.entries(h.skills ?? {})) (out[id] ??= []).push({ at: h.completedAt, type: h.type, n: r.n, t: r.t })
  }
  return out
}

/** The form a skill is in now: its newest records, as many as it takes to cover the last answers. */
export function currentForm(records = []) {
  const recent = []
  let n = 0
  for (let i = records.length - 1; i >= 0 && n < RECENT; i--) {
    recent.push(records[i])
    n += records[i].n
  }
  return summarize(recent)
}

/** One point per day of practice, oldest first: { day, at, answered, right, accuracy, seconds }. dayOf turns a time into a day key. */
export function byDay(records = [], dayOf) {
  const days = new Map()
  for (const r of records) {
    const day = dayOf(r.at)
    if (!days.has(day)) days.set(day, [])
    days.get(day).push(r)
  }
  return [...days].map(([day, list]) => ({ day, at: list[0].at, ...summarize(list) }))
}

/** Every finished skill check, oldest first: { at, answered, right, accuracy, seconds }. */
export const checksIn = (history) => history.filter((h) => h.type === 'check').map((h) => ({ at: h.completedAt, ...summarize(Object.values(h.skills ?? {})) }))

/** Is the skill accurate enough, over enough answers, for its speed to count? */
export const isAccurate = (form) => form.answered >= RECENT && form.accuracy >= ACCURATE

/**
 * Picks the skill of the next problem. Never the same one twice in a row, so each problem starts
 * with choosing a method, and more often the ones that need it: missed in this sprint, below the
 * accuracy mark, new, or slower than their target ("par").
 */
export function nextSkill(skills, forms, answers, rand = Math.random) {
  const last = answers.at(-1)?.skill
  const pool = skills.length > 1 ? skills.filter((s) => s.id !== last) : skills
  const weights = pool.map((s) => {
    const f = forms[s.id]
    const missed = answers.some((a) => a.skill === s.id && !a.correct)
    const need = !f?.answered ? 2 : f.accuracy < ACCURATE ? 3 : f.seconds > s.par ? 2 : 1
    return need + (missed ? 2 : 0)
  })
  let x = rand() * weights.reduce((a, b) => a + b, 0)
  return pool.find((_, i) => (x -= weights[i]) < 0) ?? pool.at(-1)
}

/** A clock that runs only between start() and pause(). */
export function stopwatch(now = () => performance.now()) {
  let total = 0
  let since = null
  return {
    start: () => (since ??= now()),
    pause: () => {
      if (since !== null) total += now() - since
      since = null
    },
    ms: () => total + (since === null ? 0 : now() - since),
  }
}
