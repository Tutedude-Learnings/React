import React, { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Portfolio from './Portfolio.jsx'
import MovieExplorer from './MovieExplorer.jsx'
import './styles.css'

const views = [
  { id: 'portfolio', label: 'Portfolio', Component: Portfolio },
  { id: 'movies', label: 'Movie Explorer', Component: MovieExplorer },
]

function getCurrentView() {
  const requestedView = window.location.hash.slice(1)
  return views.find(({ id }) => id === requestedView)?.id ?? views[0].id
}

function App() {
  const [currentView, setCurrentView] = useState(getCurrentView)

  useEffect(() => {
    function handleNavigation() {
      setCurrentView(getCurrentView())
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', handleNavigation)
    return () => window.removeEventListener('hashchange', handleNavigation)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main-content').focus()
      }}>Skip to content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="site-brand" href="#portfolio">
            <span className="site-brand-mark" aria-hidden="true"><span /></span>
            React Projects
          </a>
          <nav className="site-nav" aria-label="Projects">
            {views.map(({ id, label }) => (
              <a key={id} href={`#${id}`} aria-current={currentView === id ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="site-main" id="main-content" tabIndex={-1}>
        {views.map(({ id, Component }) => (
          <div key={id} hidden={currentView !== id}>
            <Component />
          </div>
        ))}
      </main>
      <footer className="site-footer">
        Tutedude · React Essentials
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
