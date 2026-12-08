/**
 * Diagram registry for this subject's reference sheet. An entry's "diagram" field in a module's
 * "equations" list names one of these. scripts/check-content.mjs reads the keys between the
 * braces below, so keep one per line.
 */
import * as D from './shapes.jsx'

export const DIAGRAMS = {
  slope: D.Slope,
  ramp: D.Ramp,
  area: D.Area,
  trapezoid: D.Trapezoid,
  pythagoras: D.Pythagoras,
  components: D.Components,
  'tip-to-tail': D.TipToTail,
  projectile: D.Projectile,
  range: D.Range,
  apex: D.Apex,
}
