import { Link, Outlet } from 'react-router-dom'
import { AmbientDotField } from './AmbientDotField'
import { Navbar } from './Navbar'

export function Layout() {
  return (
    <div className="app-shell">
      <AmbientDotField />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="page-frame" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="footer-inner">
          <span className="footer-brand">
            <span className="footer-dot" aria-hidden="true" />
            Sutra — Local-first transcript search
          </span>
          <div className="footer-links">
            <Link to="/">Search</Link>
            <Link to="/?tab=library">Library</Link>
            <Link to="/status">System status</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
