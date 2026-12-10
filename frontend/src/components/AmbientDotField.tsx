import type { CSSProperties } from 'react'

interface GlowingDot {
  x: string
  y: string
  delay: string
  duration: string
  tone: 'neutral' | 'accent'
  size: number
}

// Sparse luminous nodes aligned over the background dot matrix, concentrated
// softly around the perimeter and upper canvas so copy remains crystal-clear.
const GLOWING_DOTS: GlowingDot[] = [
  { x: '8%', y: '14%', delay: '0s', duration: '5.4s', tone: 'accent', size: 3 },
  { x: '17%', y: '28%', delay: '1.8s', duration: '6.8s', tone: 'neutral', size: 2.5 },
  { x: '6%', y: '48%', delay: '3.1s', duration: '7.2s', tone: 'neutral', size: 2.5 },
  { x: '14%', y: '68%', delay: '0.9s', duration: '6.1s', tone: 'accent', size: 3 },
  { x: '9%', y: '84%', delay: '2.6s', duration: '5.8s', tone: 'neutral', size: 2.5 },
  { x: '27%', y: '11%', delay: '2.2s', duration: '6.5s', tone: 'neutral', size: 2.5 },
  { x: '38%', y: '18%', delay: '4.0s', duration: '7.6s', tone: 'accent', size: 2.5 },
  { x: '62%', y: '13%', delay: '1.1s', duration: '6.4s', tone: 'neutral', size: 2.5 },
  { x: '74%', y: '21%', delay: '3.4s', duration: '5.6s', tone: 'accent', size: 3 },
  { x: '86%', y: '16%', delay: '0.5s', duration: '6.9s', tone: 'neutral', size: 2.5 },
  { x: '93%', y: '34%', delay: '2.9s', duration: '5.9s', tone: 'accent', size: 3 },
  { x: '84%', y: '52%', delay: '1.4s', duration: '7.4s', tone: 'neutral', size: 2.5 },
  { x: '91%', y: '71%', delay: '3.8s', duration: '6.2s', tone: 'neutral', size: 2.5 },
  { x: '82%', y: '85%', delay: '0.7s', duration: '5.5s', tone: 'accent', size: 3 },
  { x: '23%', y: '79%', delay: '4.2s', duration: '7.0s', tone: 'neutral', size: 2.5 },
  { x: '71%', y: '76%', delay: '2.0s', duration: '6.6s', tone: 'neutral', size: 2.5 },
]

export function AmbientDotField() {
  return (
    <div className="dot-field" aria-hidden="true">
      <div className="dot-field-grid" />
      <div className="dot-field-nodes">
        {GLOWING_DOTS.map((dot, index) => (
          <span
            key={index}
            className={`glow-dot glow-dot-${dot.tone}`}
            style={
              {
                left: dot.x,
                top: dot.y,
                width: `${dot.size}px`,
                height: `${dot.size}px`,
                '--dot-delay': dot.delay,
                '--dot-duration': dot.duration,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
