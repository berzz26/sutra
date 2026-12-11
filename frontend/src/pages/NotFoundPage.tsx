import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <div className="not-found-row">
        <span className="not-found-code mono">404</span>
        <span className="not-found-divider" aria-hidden="true" />
        <p className="not-found-message">This page could not be found.</p>
      </div>
      <Link to="/" className="ui-button button-secondary button-sm not-found-link">
        Return to search
      </Link>
    </section>
  )
}
