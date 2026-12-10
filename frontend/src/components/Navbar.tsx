import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

function isActivePath(pathname: string, search: string, path: string, exact?: boolean) {
  if (pathname !== path) return false
  if (exact) return search === '' || !search.includes('tab=')
  return search.includes('tab=library')
}

export function Navbar() {
  const { pathname, search } = useLocation()
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')

  useEffect(() => {
    const next = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('sutra-theme', next)
    } catch {
      // Storage may be unavailable in private browsing.
    }
  }, [dark])

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-left">
          <Link to="/" className="brand" aria-label="Sutra home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5L14.5 13H1.5L8 1.5Z" fill="currentColor" />
              </svg>
            </span>
            <span className="brand-name">sutra</span>
          </Link>
          <span className="header-slash" aria-hidden="true">/</span>
          <nav className="main-nav" aria-label="Primary navigation">
            <Link to="/" className={`nav-item ${isActivePath(pathname, search, '/', true) ? 'active' : ''}`}>
              Search
            </Link>
            <Link to="/?tab=library" className={`nav-item ${isActivePath(pathname, search, '/') ? 'active' : ''}`}>
              Library
            </Link>
            <Link to="/status" className={`nav-item ${pathname === '/status' ? 'active' : ''}`}>
              Status
            </Link>
          </nav>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setDark((value) => !value)}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>
    </header>
  )
}
