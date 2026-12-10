import { Library, Video as VideoIcon } from 'lucide-react'
import type { Video } from '../../api/endpoints'
import { formatMs } from '../../lib/format'

interface CurrentVideoContextProps {
  video: Video
  scope: 'video' | 'library'
  libraryCount: number
  onScopeChange: (scope: 'video' | 'library') => void
  onChangeVideo: () => void
}

export function CurrentVideoContext({
  video,
  scope,
  libraryCount,
  onScopeChange,
  onChangeVideo,
}: CurrentVideoContextProps) {
  return (
    <div className="context-block">
      <div className="context-header">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt="" />
        ) : (
          <div className="context-thumb-fallback">
            <VideoIcon size={18} aria-hidden="true" />
          </div>
        )}
        <div className="context-copy">
          <span className="context-status">
            <span className="status-dot-sm" aria-hidden="true" /> Ready to search
          </span>
          <h3 title={video.title}>{video.title || 'Untitled video'}</h3>
          <div className="context-meta">
            <span>{video.source_type === 'youtube' ? 'YouTube' : 'Transcript file'}</span>
            {video.channel && <span>{video.channel}</span>}
            {video.duration_ms && <span className="mono">{formatMs(video.duration_ms)}</span>}
          </div>
        </div>
        <button type="button" className="context-change" onClick={onChangeVideo}>
          Change video
        </button>
      </div>
      <div className="scope-toggle" role="group" aria-label="Search scope">
        <button
          type="button"
          className={scope === 'video' ? 'active' : ''}
          aria-pressed={scope === 'video'}
          onClick={() => onScopeChange('video')}
        >
          <VideoIcon size={13} aria-hidden="true" /> This video
        </button>
        <button
          type="button"
          className={scope === 'library' ? 'active' : ''}
          aria-pressed={scope === 'library'}
          onClick={() => onScopeChange('library')}
        >
          <Library size={13} aria-hidden="true" /> Entire library
          <span className="scope-count">{libraryCount}</span>
        </button>
      </div>
    </div>
  )
}
