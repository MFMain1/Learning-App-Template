/**
 * Small diagrams for this subject's reference sheet. Each one is a 120 x 72 SVG that shows what
 * its entry says as a picture: a slope, an area, an arrow, a curve. Labels are plain text.
 * Build them from the engine's primitives, then register each one in ./index.js.
 */
import { C, Frame, Label, Arrow, Axes, curve } from '../../components/diagrams/primitives.jsx'

/* ---------------- Sample module ---------------- */

export function Slope() {
  return (
    <Frame label="A straight position graph with a rise-over-run triangle">
      <Axes x="t" y="x" />
      <line x1={20} y1={56} x2={104} y2={16} stroke={C.cyan} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M44 44.6 H80 V27.4" fill="none" stroke={C.amber} strokeWidth={1.5} strokeDasharray="3 2" />
      <Label x={62} y={53} anchor="middle" color={C.amber} italic>
        Δt
      </Label>
      <Label x={84} y={39} color={C.amber} italic>
        Δx
      </Label>
    </Frame>
  )
}

export function Ramp() {
  return (
    <Frame label="Velocity rising in a straight line from v zero with slope a">
      <Axes x="t" y="v" />
      <line x1={14} y1={48} x2={106} y2={12} stroke={C.cyan} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={14} cy={48} r={2.5} fill={C.amber} />
      <Label x={18} y={58} color={C.amber} italic>
        v₀
      </Label>
      <path d="M60 30 H84 V20.6" fill="none" stroke={C.amber} strokeWidth={1.3} strokeDasharray="3 2" />
      <Label x={88} y={30} color={C.amber}>
        slope a
      </Label>
    </Frame>
  )
}

export function Area() {
  const f = (x) => 44 - 14 * Math.sin((x - 14) / 22) - (x - 14) * 0.12
  return (
    <Frame label="Shaded area under a velocity curve">
      <Axes x="t" y="v" />
      <path d={`${curve(f, 14, 100)} L100 62 L14 62 Z`} fill={C.cyan} fillOpacity={0.2} />
      <path d={curve(f, 14, 100)} fill="none" stroke={C.cyan} strokeWidth={2.2} />
      <Label x={57} y={56} anchor="middle" color="#e2e8f0">
        area = Δx
      </Label>
    </Frame>
  )
}

export function Trapezoid() {
  return (
    <Frame label="Area under a rising velocity line split into a rectangle and a triangle">
      <Axes x="t" y="v" />
      <rect x={14} y={46} width={86} height={16} fill={C.cyan} fillOpacity={0.22} />
      <polygon points="14,46 100,46 100,14" fill={C.amber} fillOpacity={0.25} />
      <line x1={14} y1={46} x2={100} y2={14} stroke={C.cyan} strokeWidth={2.2} />
      <line x1={100} y1={14} x2={100} y2={62} stroke={C.axis} strokeDasharray="2 2" />
      <Label x={57} y={57} anchor="middle" color={C.cyan}>
        v₀t
      </Label>
      <Label x={76} y={42} anchor="middle" color={C.amber}>
        ½at²
      </Label>
    </Frame>
  )
}

export function Pythagoras() {
  return (
    <Frame label="A right triangle with legs A x and A y and the vector as hypotenuse">
      <line x1={20} y1={60} x2={92} y2={60} stroke={C.amber} strokeWidth={2} strokeDasharray="4 2" />
      <line x1={92} y1={60} x2={92} y2={12} stroke={C.pink} strokeWidth={2} strokeDasharray="4 2" />
      <path d="M86 60 V54 H92" fill="none" stroke={C.axis} />
      <Arrow x1={20} y1={60} x2={92} y2={12} color={C.cyan} width={2.4} />
      <Label x={56} y={70} anchor="middle" color={C.amber} italic>
        Aₓ
      </Label>
      <Label x={96} y={40} color={C.pink} italic>
        Ay
      </Label>
      <Label x={48} y={32} anchor="middle" color={C.cyan}>
        |A|
      </Label>
    </Frame>
  )
}

export function Components() {
  return (
    <Frame label="A vector at angle theta with its shadows on the x and y axes">
      <Axes />
      <line x1={90} y1={16} x2={90} y2={62} stroke={C.axis} strokeDasharray="2 2" />
      <line x1={14} y1={16} x2={90} y2={16} stroke={C.axis} strokeDasharray="2 2" />
      <line x1={14} y1={62} x2={90} y2={62} stroke={C.amber} strokeWidth={3} />
      <line x1={14} y1={62} x2={14} y2={16} stroke={C.pink} strokeWidth={3} />
      <Arrow x1={14} y1={62} x2={90} y2={16} color={C.cyan} width={2.2} />
      <path d="M30 62 A16 16 0 0 0 27.7 53.7" fill="none" stroke={C.text} />
      <Label x={33} y={58} italic>
        θ
      </Label>
      <Label x={52} y={70} anchor="middle" color={C.amber}>
        A cos θ
      </Label>
      <Label x={17} y={34} color={C.pink}>
        A sin θ
      </Label>
    </Frame>
  )
}

export function TipToTail() {
  return (
    <Frame label="Vector A then vector B, and their sum from start to finish">
      <Arrow x1={14} y1={60} x2={62} y2={44} color={C.cyan} width={2.2} />
      <Arrow x1={62} y1={44} x2={98} y2={10} color={C.amber} width={2.2} />
      <Arrow x1={14} y1={60} x2={98} y2={10} color={C.pink} width={2.2} dash="4 2" />
      <Label x={40} y={62} color={C.cyan} italic>
        A
      </Label>
      <Label x={86} y={34} color={C.amber} italic>
        B
      </Label>
      <Label x={42} y={30} color={C.pink}>
        A + B
      </Label>
    </Frame>
  )
}

const arc = (x) => 62 - 50 * (1 - ((x - 60) / 48) ** 2)

export function Projectile() {
  return (
    <Frame label="A parabolic flight path with horizontal and vertical launch velocity">
      <line x1={6} y1={62} x2={114} y2={62} stroke={C.axis} />
      <path d={curve(arc, 12, 108)} fill="none" stroke={C.cyan} strokeWidth={2} />
      {[24, 36, 48, 60, 72, 84, 96].map((x) => (
        <circle key={x} cx={x} cy={arc(x)} r={1.6} fill="#e2e8f0" />
      ))}
      <Arrow x1={12} y1={62} x2={34} y2={62} color={C.amber} width={2} />
      <Arrow x1={12} y1={62} x2={12} y2={36} color={C.pink} width={2} />
      <Label x={36} y={70} color={C.amber} italic>
        vₓ t
      </Label>
      <Label x={66} y={54} anchor="middle" color={C.pink} italic>
        vy t − ½gt²
      </Label>
    </Frame>
  )
}

export function Range() {
  return (
    <Frame label="A parabolic flight path with its range marked along the ground">
      <line x1={6} y1={58} x2={114} y2={58} stroke={C.axis} />
      <path d={curve((x) => arc(x) - 4, 12, 108)} fill="none" stroke={C.cyan} strokeWidth={2} />
      <Arrow x1={60} y1={66} x2={12} y2={66} color={C.amber} width={1.4} />
      <Arrow x1={60} y1={66} x2={108} y2={66} color={C.amber} width={1.4} />
      <Label x={60} y={52} anchor="middle" color={C.amber} italic>
        R
      </Label>
    </Frame>
  )
}

export function Apex() {
  return (
    <Frame label="A parabolic flight path with its peak height marked">
      <line x1={6} y1={62} x2={114} y2={62} stroke={C.axis} />
      <path d={curve(arc, 12, 108)} fill="none" stroke={C.cyan} strokeWidth={2} />
      <Arrow x1={60} y1={62} x2={60} y2={14} color={C.amber} width={1.4} />
      <Label x={64} y={42} color={C.amber} italic>
        H
      </Label>
      <Arrow x1={60} y1={12} x2={80} y2={12} color={C.pink} width={1.6} />
      <Label x={84} y={15} color={C.pink} italic>
        vy = 0
      </Label>
    </Frame>
  )
}
