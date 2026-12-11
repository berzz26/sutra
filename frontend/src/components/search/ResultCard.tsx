import { memo, useMemo, useState } from 'react'
import { ArrowUpRight, Video as VideoIcon } from 'lucide-react'
import type { SearchResult, Video } from '../../api/endpoints'
import {
  buildTranscriptExcerpt,
  escapeRegExp,
  formatMs,
  meaningfulQueryTerms,
  safeExternalUrl,
} from '../../lib/format'

export const ResultCard = memo(function ResultCard({
  result,
  video,
  query,
}: {
  result: SearchResult
  video?: Video
  query: string
  index: number
}) {
  const href = safeExternalUrl(result.timestamp_url || result.original_url || video?.original_url)

  const excerpt = useMemo(() => buildTranscriptExcerpt(result.text, query), [result.text, query])

  return (
    <article className="result-card">
      <div className="result-media">
        <Thumbnail src={video?.thumbnail_url} />
        <span className="result-timestamp">{formatMs(result.start_ms)}</span>
      </div>
      <div className="result-content">
        <div className="result-meta">
          <span>{video?.source_type === 'youtube' || result.original_url ? 'YouTube' : 'Transcript'}</span>
          {video?.channel && <span>{video.channel}</span>}
          {video?.language && <span className="mono">{video.language}</span>}
        </div>
        <h3>{result.video_title || video?.title || 'Untitled video'}</h3>
        <p className="result-excerpt">
          <Highlight text={excerpt} query={query} />
        </p>
        <div className="result-footer">
          <span className="mono result-range">
            {formatMs(result.start_ms)} – {formatMs(result.end_ms)}
          </span>
          {href && (
            <a className="result-open" href={href} target="_blank" rel="noopener noreferrer">
              Open moment <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
})

const Thumbnail = memo(function Thumbnail({ src }: { src?: string }) {
  const [failed, setFailed] = useState(!src)
  if (failed || !src)
    return (
      <div className="thumbnail-fallback">
        <VideoIcon size={20} aria-hidden="true" />
      </div>
    )
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
})

const Highlight = memo(function Highlight({ text, query }: { text: string; query: string }) {
  const segments = useMemo(() => {
    const terms = meaningfulQueryTerms(query)
    if (!terms.length) return null

    const pattern = new RegExp(`\\b(${terms.map(escapeRegExp).join('|')})\\b`, 'gi')
    const parts = text.split(pattern)
    const termSet = new Set(terms)

    return parts.map((part, i) =>
      termSet.has(part.toLocaleLowerCase()) ? <mark key={i}>{part}</mark> : part,
    )
  }, [text, query])

  if (!segments) return <>{text}</>
  return <>{segments}</>
})
