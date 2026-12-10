import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'

export interface ProgressiveFluxPhase {
  at: number
  label: string
}

interface ProgressiveFluxLoaderProps {
  value?: number
  phases?: ProgressiveFluxPhase[]
  showLabel?: boolean
  onComplete?: () => void
  className?: string
}

const DEFAULT_PHASES: ProgressiveFluxPhase[] = [
  { at: 0, label: 'Starting up' },
  { at: 25, label: 'Loading assets' },
  { at: 55, label: 'Preparing index' },
  { at: 80, label: 'Almost ready' },
  { at: 100, label: 'Complete' },
]

function pickLabel(value: number, phases: ProgressiveFluxPhase[]) {
  let active = phases[0]?.label ?? ''
  for (const phase of phases) if (value >= phase.at) active = phase.label
  return active
}

export function ProgressiveFluxLoader({
  value = 0,
  phases = DEFAULT_PHASES,
  showLabel = true,
  onComplete,
  className = '',
}: ProgressiveFluxLoaderProps) {
  const reduced = Boolean(useReducedMotion())
  const current = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
  const rounded = Math.round(current)
  const sortedPhases = useMemo(() => [...phases].sort((a, b) => a.at - b.at), [phases])
  const label = useMemo(() => pickLabel(current, sortedPhases), [current, sortedPhases])
  const completed = useRef(false)

  useEffect(() => {
    if (current >= 100 && !completed.current) {
      completed.current = true
      onComplete?.()
    }
    if (current < 100) completed.current = false
  }, [current, onComplete])

  return (
    <div className={`progressive-flux-loader ${className}`.trim()}>
      {showLabel && (
        <div className="flux-label-wrap">
          <span className="flux-label">{label}</span>
          <span className="flux-percent">{rounded}%</span>
        </div>
      )}
      <div
        className="flux-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rounded}
        aria-valuetext={`${rounded}% — ${label}`}
        aria-label="Indexing progress"
      >
        <motion.div
          className="flux-fill"
          initial={false}
          animate={{ width: `${current}%` }}
          transition={reduced ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {!reduced && current > 0 && current < 100 && (
            <motion.span
              className="flux-sheen"
              aria-hidden="true"
              animate={{ x: ['-110%', '220%'] }}
              transition={{ duration: 1.5, ease: 'linear', repeat: Infinity }}
            />
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default ProgressiveFluxLoader
