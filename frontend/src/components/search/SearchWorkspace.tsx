import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowUpRight,
  Check,
  FileText,
  Folder,
  Link2,
  ScanSearch,
  Search as SearchIcon,
  SquarePlay,
  Upload,
  Video as VideoIcon,
} from 'lucide-react'
import type { Cue, ProcessingState, SubtitleOption, Video, YouTubeMetadata } from '../../api/endpoints'
import { formatMs } from '../../lib/format'
import { CurrentVideoContext } from './CurrentVideoContext'
import { BrowseMetadata, BrowseTranscript } from './BrowseVideo'
import { ProgressiveFluxLoader, type ProgressiveFluxPhase } from '../ProgressiveFluxLoader'

export type WorkspaceTab = 'youtube' | 'library' | 'transcript' | 'find'

const TABS: Array<{ id: WorkspaceTab; label: string; icon: typeof Folder }> = [
  { id: 'youtube', label: 'YouTube', icon: SquarePlay },
  { id: 'library', label: 'Library', icon: Folder },
  { id: 'transcript', label: 'Transcript', icon: FileText },
  { id: 'find', label: 'Find Video', icon: ScanSearch },
]

const SUGGESTIONS = [
  'How does database replication work?',
  'What is the future of AI?',
  'Explain this concept simply',
]

const PIPELINE_PHASES: ProgressiveFluxPhase[] = [
  { at: 0, label: 'Starting up' },
  { at: 15, label: 'Fetching transcript' },
  { at: 45, label: 'Queued for indexing' },
  { at: 60, label: 'Building chunks' },
  { at: 70, label: 'Generating embeddings' },
  { at: 95, label: 'Saving index' },
  { at: 100, label: 'Ready to search' },
]

interface SearchWorkspaceProps {
  tab: WorkspaceTab
  onTabChange: (tab: WorkspaceTab) => void

  currentVideo: Video | null
  onChangeVideo: () => void
  searchScope: 'video' | 'library'
  onScopeChange: (scope: 'video' | 'library') => void
  libraryCount: number
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  searching: boolean
  onSearchSubmit: () => void
  onSuggestionPick: (query: string) => void

  url: string
  onUrlChange: (value: string) => void
  busy: boolean
  youtubePreview: YouTubeMetadata | null
  subtitleOptions: SubtitleOption[]
  translatedSubtitleOptions: SubtitleOption[]
  selectedSubtitle: string
  onSelectSubtitle: (value: string) => void
  onFetchMetadata: () => void
  onIndexVideo: () => void
  pipeline: { progress: number; stage: string; state: ProcessingState | null } | null

  file: File | null
  onFileChange: (file: File | null) => void
  uploadTitle: string
  onUploadTitleChange: (value: string) => void
  uploadURL: string
  onUploadURLChange: (value: string) => void
  onUpload: () => void

  videos: Video[]
  browseQuery: string
  onBrowseQueryChange: (value: string) => void
  browseResults: Video[]
  browseSelected: Video | null
  onSelectBrowse: (video: Video) => void
  browseCues: Cue[]
  browseLoading: boolean
}

export function SearchWorkspace(props: SearchWorkspaceProps) {
  const { tab, onTabChange } = props
  const primaryInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (primaryInputRef.current) {
        event.preventDefault()
        primaryInputRef.current.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <section className="workspace" aria-label="Search workspace">
      <span className="corner-mark corner-tl" aria-hidden="true" />
      <span className="corner-mark corner-tr" aria-hidden="true" />
      <span className="corner-mark corner-bl" aria-hidden="true" />
      <span className="corner-mark corner-br" aria-hidden="true" />

      <div className="workspace-tabs" role="tablist" aria-label="Search source">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`workspace-tab ${tab === id ? 'active' : ''}`}
            onClick={() => onTabChange(id)}
          >
            <Icon size={14} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="workspace-body">
        <div className="workspace-pane" key={tab}>
          {tab === 'youtube' && (
            <YouTubePane {...props} searchable={Boolean(props.currentVideo)} inputRef={primaryInputRef} />
          )}
          {tab === 'library' && <LibraryPane {...props} inputRef={primaryInputRef} />}
          {tab === 'transcript' && <TranscriptPane {...props} />}
          {tab === 'find' && <FindPane {...props} inputRef={primaryInputRef} />}
        </div>

        {props.pipeline && (props.busy || props.pipeline.stage === 'failed') && (
          <PipelineProgress
            progress={props.pipeline.progress}
            stage={props.pipeline.stage}
            state={props.pipeline.state}
          />
        )}
      </div>
    </section>
  )
}

/* ---------- YouTube: progressive ingestion, then in-video search ---------- */

function YouTubePane({
  searchable,
  inputRef,
  ...props
}: SearchWorkspaceProps & { searchable: boolean; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const value = searchable ? props.searchQuery : props.url
  const isSubmitting = searchable ? props.searching : props.busy

  return (
    <div>
      {searchable && props.currentVideo && (
        <CurrentVideoContext
          video={props.currentVideo}
          scope={props.searchScope}
          libraryCount={props.libraryCount}
          onScopeChange={props.onScopeChange}
          onChangeVideo={props.onChangeVideo}
        />
      )}
      <form
        className="search-bar"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          if (searchable) props.onSearchSubmit()
          else props.onFetchMetadata()
        }}
      >
        <span className="search-bar-icon" aria-hidden="true">
          {searchable ? <SearchIcon size={16} /> : <Link2 size={16} />}
        </span>
        <input
          ref={inputRef}
          aria-label={searchable ? 'Search query' : 'YouTube URL'}
          value={value}
          onChange={(event) =>
            searchable ? props.onSearchQueryChange(event.target.value) : props.onUrlChange(event.target.value)
          }
          placeholder={
            searchable ? 'Describe a topic or question in this video…' : 'Paste a YouTube URL to fetch subtitles…'
          }
          maxLength={2000}
          autoComplete="off"
        />
        {!value && (
          <kbd className="kbd-hint" aria-hidden="true">
            /
          </kbd>
        )}
        <button type="submit" className="search-submit" disabled={isSubmitting}>
          {isSubmitting ? <LoaderIcon /> : searchable ? <SearchIcon size={14} /> : <ArrowUpRight size={14} />}
          <span className="submit-label">{searchable ? 'Search' : 'Fetch video'}</span>
        </button>
      </form>
      {searchable ? (
        <div className="suggest-row">
          <span className="suggest-label">Try</span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="suggest-chip"
              onClick={() => props.onSuggestionPick(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : (
        <IngestFlow {...props} />
      )}
    </div>
  )
}

function IngestFlow({ ...props }: SearchWorkspaceProps) {
  const preview = props.youtubePreview
  return (
    <>
      {!preview && !props.busy && (
        <div className="suggest-row">
          <span className="suggest-label">Or search library</span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="suggest-chip"
              onClick={() => props.onSuggestionPick(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      {props.busy && !preview && (
        <div className="suggest-row">
          <LoaderIcon />
          <span>Fetching video details…</span>
        </div>
      )}
      {preview && (
        <>
          <div className="video-preview">
            <img
              src={preview.thumbnail_url}
              alt=""
              onError={(event) => {
                event.currentTarget.style.display = 'none'
              }}
            />
            <div className="video-preview-copy">
              <strong>{preview.title || 'Untitled video'}</strong>
              <span>
                {preview.channel || 'YouTube'}
                {preview.duration_ms ? ` · ${formatMs(preview.duration_ms)}` : ''}
              </span>
            </div>
            <span className="preview-status">
              <Check size={12} aria-hidden="true" /> Subtitles found
            </span>
          </div>
          <div className="ingest-fields">
            <div className="ingest-row">
              <div className="ingest-select-group">
                <label className="field-label" htmlFor="subtitle-language">
                  Subtitle track <small>English selected when available</small>
                </label>
                <select
                  id="subtitle-language"
                  className="subtitle-select"
                  value={
                    props.translatedSubtitleOptions.some(
                      (option) => `${option.source}:${option.language}` === props.selectedSubtitle,
                    )
                      ? ''
                      : props.selectedSubtitle
                  }
                  onChange={(event) => props.onSelectSubtitle(event.target.value)}
                >
                  <option value="">English</option>
                  {props.subtitleOptions.map((option) => (
                    <option
                      key={`${option.source}:${option.language}`}
                      value={`${option.source}:${option.language}`}
                    >
                      {option.language}
                      {option.name ? ` — ${option.name}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="index-action" onClick={props.onIndexVideo} disabled={props.busy}>
                {props.busy ? (
                  <>
                    <LoaderIcon /> Indexing video
                  </>
                ) : (
                  <>
                    Index video <ArrowUpRight size={15} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

/* ---------- Library: natural-language search across everything ---------- */

function LibraryPane({
  inputRef,
  ...props
}: SearchWorkspaceProps & { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <div>
      <form
        className="search-bar"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          props.onSearchSubmit()
        }}
      >
        <span className="search-bar-icon" aria-hidden="true">
          <SearchIcon size={16} />
        </span>
        <input
          ref={inputRef}
          aria-label="Search your entire library"
          value={props.searchQuery}
          onChange={(event) => props.onSearchQueryChange(event.target.value)}
          placeholder="Search across your entire video library…"
          maxLength={2000}
          autoComplete="off"
        />
        {!props.searchQuery && (
          <kbd className="kbd-hint" aria-hidden="true">
            /
          </kbd>
        )}
        <button type="submit" className="search-submit" disabled={props.searching}>
          {props.searching ? <LoaderIcon /> : <SearchIcon size={14} />}
          <span className="submit-label">Search</span>
        </button>
      </form>
      <div className="suggest-row">
        <span className="suggest-label">Try</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="suggest-chip"
            onClick={() => props.onSuggestionPick(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Transcript: bring your own .vtt / .srt ---------- */

function TranscriptPane({ ...props }: SearchWorkspaceProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const openPicker = () => fileInput.current?.click()

  return (
    <div className="upload-pane">
      <div
        className={`drop-zone ${props.file ? 'has-file' : ''} ${dragging ? 'dragging' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Choose a transcript file"
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openPicker()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          props.onFileChange(event.dataTransfer.files.item(0))
        }}
      >
        <input
          ref={fileInput}
          type="file"
          accept=".vtt,.srt"
          hidden
          onChange={(event) => props.onFileChange(event.target.files?.[0] ?? null)}
        />
        <span className="drop-zone-icon" aria-hidden="true">
          {props.file ? <Check size={16} /> : <Upload size={16} />}
        </span>
        <div className="drop-zone-copy">
          <strong>{props.file ? props.file.name : 'Drop a .vtt or .srt transcript here'}</strong>
          <span>{props.file ? 'Click to replace file' : 'Or click to browse local files · Indexed on your machine'}</span>
        </div>
        <span className="drop-zone-ext" aria-hidden="true">
          .VTT / .SRT
        </span>
      </div>

      {props.file && (
        <>
          <div className="upload-fields">
            <div className="input-group">
              <label className="field-label" htmlFor="upload-title">
                Title <small>Optional</small>
              </label>
              <input
                id="upload-title"
                className="ui-input"
                value={props.uploadTitle}
                onChange={(event) => props.onUploadTitleChange(event.target.value)}
                placeholder="Talk or lecture title"
              />
            </div>
            <div className="input-group">
              <label className="field-label" htmlFor="upload-url">
                Original URL <small>Optional</small>
              </label>
              <input
                id="upload-url"
                className="ui-input"
                value={props.uploadURL}
                onChange={(event) => props.onUploadURLChange(event.target.value)}
                placeholder="https://youtube.com/watch?v=…"
              />
            </div>
          </div>
          <div className="upload-submit-row">
            <button type="button" className="index-action" onClick={props.onUpload} disabled={props.busy}>
              {props.busy ? (
                <>
                  <LoaderIcon /> Indexing transcript
                </>
              ) : (
                <>
                  Upload &amp; index <ArrowUpRight size={15} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------- Find video: locate a video, inspect its transcript ---------- */

function FindPane({
  inputRef,
  ...props
}: SearchWorkspaceProps & { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <div className="find-pane">
      <form className="search-bar" onSubmit={(event: FormEvent) => event.preventDefault()}>
        <span className="search-bar-icon" aria-hidden="true">
          <SearchIcon size={16} />
        </span>
        <input
          ref={inputRef}
          aria-label="Filter library by title or channel"
          value={props.browseQuery}
          onChange={(event) => props.onBrowseQueryChange(event.target.value)}
          placeholder="Filter library by title or channel…"
          autoComplete="off"
        />
        {!props.browseQuery && (
          <kbd className="kbd-hint" aria-hidden="true">
            /
          </kbd>
        )}
      </form>
      <div className="find-list" aria-label="Matching videos">
        {props.videos.length === 0 && (
          <div className="find-empty">
            No videos in your library yet. Index a YouTube video or upload a transcript to get started.
          </div>
        )}
        {props.videos.length > 0 && props.browseResults.length === 0 && (
          <div className="find-empty">No videos match “{props.browseQuery.trim()}”.</div>
        )}
        {props.browseResults.map((video) => (
          <button
            type="button"
            key={video.id}
            className={`find-item ${props.browseSelected?.id === video.id ? 'selected' : ''}`}
            onClick={() => props.onSelectBrowse(video)}
          >
            {video.thumbnail_url ? (
              <img
                src={video.thumbnail_url}
                alt=""
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            ) : (
              <span className="find-item-fallback">
                <VideoIcon size={15} aria-hidden="true" />
              </span>
            )}
            <span className="find-item-copy">
              <strong title={video.title}>{video.title || 'Untitled video'}</strong>
              <small>
                {video.source_type === 'youtube' ? 'YouTube' : 'Transcript file'}
                {video.channel && ` · ${video.channel}`}
                {video.duration_ms && ` · ${formatMs(video.duration_ms)}`}
              </small>
            </span>
            {video.status !== 'ready' && <small className="find-status">{video.status}</small>}
          </button>
        ))}
      </div>
      {props.browseSelected && <BrowseMetadata video={props.browseSelected} />}
      {props.browseSelected && (
        <BrowseTranscript video={props.browseSelected} cues={props.browseCues} loading={props.browseLoading} />
      )}
    </div>
  )
}

/* ---------- Shared bits ---------- */

function PipelineProgress({
  progress,
  stage,
  state,
}: {
  progress: number
  stage: string
  state: ProcessingState | null
}) {
  const failed = stage === 'failed'
  return (
    <div className={`pipeline-progress ${failed ? 'failed' : ''}`} aria-live="polite">
      <ProgressiveFluxLoader
        value={progress}
        phases={failed ? [{ at: 0, label: 'Indexing failed' }] : PIPELINE_PHASES}
      />
      {state && (
        <div className="pipeline-counts">
          <small>
            {state.cue_count} cues · {state.embedding_count} embeddings
          </small>
        </div>
      )}
    </div>
  )
}

function LoaderIcon() {
  return (
    <svg
      className="spin"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </svg>
  )
}
