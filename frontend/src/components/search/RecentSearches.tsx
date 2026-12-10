import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Video as VideoIcon } from 'lucide-react'
import type { RecentSearch } from '../../lib/recentSearches'
import { formatMs } from '../../lib/format'

const PAGE_SIZE = 2

export function RecentSearches({
  items,
  onRun,
}: {
  items: RecentSearch[]
  onRun: (entry: RecentSearch) => void
}) {
  const [offset, setOffset] = useState(0)

  const visible = useMemo(() => {
    if (items.length <= PAGE_SIZE) return items
    const safe = ((offset % items.length) + items.length) % items.length
    return Array.from({ length: Math.min(PAGE_SIZE, items.length) }, (_, index) => items[(safe + index) % items.length])
  }, [items, offset])

  if (items.length === 0) return null

  const multiplePages = items.length > PAGE_SIZE
  const canGoBack = multiplePages && ((offset % items.length) + items.length) % items.length !== 0

  return (
    <section className="recent-section" aria-labelledby="recent-heading">
      <div className="section-heading">
        <h2 id="recent-heading">Recent searches</h2>
        <span className="spacer" />
        {multiplePages && (
          <div className="recent-nav">
            <button
              type="button"
              className="recent-next"
              aria-label="Previous recent searches"
              disabled={!canGoBack}
              onClick={() => setOffset((value) => value - 1)}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="recent-next"
              aria-label="Next recent searches"
              onClick={() => setOffset((value) => value + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
      <div className="recent-grid">
        {visible.map((entry) => (
          <RecentSearchCard key={entry.id} entry={entry} onRun={() => onRun(entry)} />
        ))}
      </div>
    </section>
  )
}

function RecentSearchCard({ entry, onRun }: { entry: RecentSearch; onRun: () => void }) {
  return (
    <button type="button" className="recent-card" onClick={onRun}>
      <span className="recent-thumb">
        {entry.thumbnailUrl ? (
          <img
            src={entry.thumbnailUrl}
            alt=""
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <span className="recent-fallback">
            <VideoIcon size={18} aria-hidden="true" />
          </span>
        )}
        {entry.durationMs ? <span className="recent-duration">{formatMs(entry.durationMs)}</span> : null}
      </span>
      <span className="recent-copy">
        <span className="recent-query">{entry.videoTitle || entry.query}</span>
        {entry.videoTitle && <span className="recent-sub">{entry.query}</span>}
        <span className="recent-meta">
          <span>{entry.scope === 'video' || entry.sourceType === 'youtube' ? 'YouTube' : 'Library'}</span>
          {entry.durationMs ? <span className="mono">{formatMs(entry.durationMs)}</span> : <span>Query</span>}
        </span>
      </span>
    </button>
  )
}
