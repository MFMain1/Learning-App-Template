/**
 * Question type registry: every graded format a lesson or exam can ask, with its screen.
 *
 * Each type is one rules file in this folder (content check, answer text, flags; see drill.js)
 * plus one card component that shows the question and reports the answer. Lessons and exams
 * look the type up here by a step's "type", so adding a format never touches the lesson engine.
 *
 * Card props: { step, exam, onAnswer, onContinue, xpFor, getPausedMs, chipPrefix, note, aside, work,
 *               saved, onProgress }
 *   onAnswer({ correct, seconds, response, xp })  once, when the learner commits an answer
 *   onContinue()                                  when they tap Continue after the feedback
 *   exam: true means lock the answer in and show no feedback (the exam reviews it at the end)
 *   aside: the panel of sheet entries to show under the prompt; work: the pinned "Your work"
 *   panel for types that use it (usesWorkPanel).
 *   onProgress(place) saves a half-done answer; saved hands it back when the question reopens.
 *
 * Review (optional): a component that shows { step, response } in the exam review, for answers
 * that do not fit in one line of text.
 */
import DrillCard from '../components/steps/DrillCard.jsx'
import PuzzleCard from '../components/steps/PuzzleCard.jsx'
import SortCard, { SortReview } from '../components/steps/SortCard.jsx'
import OrderCard, { OrderReview } from '../components/steps/OrderCard.jsx'
import SpotCard, { SpotReview } from '../components/steps/SpotCard.jsx'
import { QUESTION_RULES } from './rules.js'

export const QUESTION_TYPES = {
  drill: { ...QUESTION_RULES.drill, Card: DrillCard, usesWorkPanel: true },
  puzzle: { ...QUESTION_RULES.puzzle, Card: PuzzleCard },
  sort: { ...QUESTION_RULES.sort, Card: SortCard, Review: SortReview },
  order: { ...QUESTION_RULES.order, Card: OrderCard, Review: OrderReview },
  spot: { ...QUESTION_RULES.spot, Card: SpotCard, Review: SpotReview },
}

export const questionType = (step) => QUESTION_TYPES[step?.type] ?? null
