import { useCallback, useEffect, useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { getHealth } from '../api/endpoints'
import { ApiError } from '../api/client'
import { Button, Card } from '../components/ui'

export function StatusPage() {
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const [checking, setChecking] = useState(true)

  const checkHealth = useCallback(async () => {
    setChecking(true)
    setError(null)
    const started = performance.now()
    try {
      const result = await getHealth()
      setStatus(result.status)
      setLatencyMs(Math.max(1, Math.round(performance.now() - started)))
    } catch (cause: unknown) {
      setStatus(null)
      setLatencyMs(null)
      setError(cause instanceof ApiError ? cause.message : 'Unable to reach local backend.')
    } finally {
      setChecking(false)
    }
  }, [])

  useEffect(() => {
    void checkHealth()
  }, [checkHealth])

  return (
    <section className="status-page">
      <div className="status-header">
        <div>
          <h1>System status</h1>
          <p className="muted-copy">Live health probe for the local Sutra API and transcript indexing pipeline.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void checkHealth()} disabled={checking}>
          <RefreshCw size={13} className={checking ? 'spin' : ''} aria-hidden="true" />
          Check again
        </Button>
      </div>

      <Card className="status-card">
        <div className="status-row">
          <div className="status-row-label">
            <strong>Local API</strong>
            <span className="mono">/api/v1/health</span>
          </div>
          <div className="status-row-value">
            {checking ? (
              <span className="status-indicator">
                <Loader2 className="spin" size={13} aria-hidden="true" /> Checking…
              </span>
            ) : error ? (
              <span className="status-indicator error-copy">
                <span className="status-dot error" aria-hidden="true" /> Unreachable
              </span>
            ) : (
              <span className="status-indicator ok">
                <span className="status-dot" aria-hidden="true" /> Operational ({status})
              </span>
            )}
          </div>
        </div>

        <div className="status-row">
          <div className="status-row-label">
            <strong>Response time</strong>
            <span>Round-trip probe latency</span>
          </div>
          <div className="status-row-value mono">{latencyMs !== null ? `${latencyMs} ms` : '—'}</div>
        </div>

        {error && (
          <div className="status-error-box" role="alert">
            {error}
          </div>
        )}
      </Card>
    </section>
  )
}
