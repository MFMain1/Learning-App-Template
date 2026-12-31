/**
 * practice.js: timed practice for subjects that need speed as well as understanding.
 *
 * Off unless src/subject/config.js has practice: { enabled: true }. The skills are in
 * src/subject/data/practice.json (README, "Timed practice"); an app without that file has none.
 */
import { subject } from './subject.js'
import { freshStep } from './fresh.js'
import { currentForm, skillHistory } from './speed.js'

const file = Object.values(import.meta.glob('../subject/data/practice.json', { eager: true, import: 'default' }))[0]

export const practice = { enabled: false, seconds: 120, ...subject.practice }

export const skills = practice.enabled ? (file?.skills ?? []) : []

/** "2-minute sprint" */
export const sprintName = practice.seconds % 60 ? `${practice.seconds}-second sprint` : `${practice.seconds / 60}-minute sprint`

/** Skills open for practice: those without a lesson from the start, the others once their lesson is finished. */
export function openSkills(save) {
  const done = new Set(Object.keys(save.lessons).map((key) => key.split('/')[1]))
  return skills.filter((s) => !s.lesson || done.has(s.lesson))
}

/** skillId -> current form (utils/speed.js) */
export function skillForms(save) {
  return Object.fromEntries(Object.entries(skillHistory(save.history)).map(([id, records]) => [id, currentForm(records)]))
}

/** A new problem for a skill, and not one of the prompts already seen in this session. */
export function makeProblem(skill, seed, seen = new Set()) {
  let step
  for (let i = 0; i < 20; i++) {
    const pattern = skill.problems[Math.floor(Math.random() * skill.problems.length)]
    step = freshStep({ ...pattern, id: skill.id }, `${seed}|${i}`)
    if (!seen.has(step.prompt)) break
  }
  return step
}
