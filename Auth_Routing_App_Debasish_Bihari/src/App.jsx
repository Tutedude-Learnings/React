import { useLayoutEffect, useRef } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './auth/AuthContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'

function FieldworkMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="#21443a" />
      <path
        d="M11 19l13-6 13 6v12l-13 6-13-6zm0 0 13 6 13-6M24 25v12m-6.5-21 13 6"
        stroke="#f4f5df"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SiteHeader() {
  const { user, logOut } = useAuth()
  const navigate = useNavigate()

  function signOut() {
    logOut()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link className="brand" to="/">
          <FieldworkMark />
          <span>Fieldwork</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <div className="site-nav__links">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
            {user && <NavLink to="/profile">Profile</NavLink>}
          </div>
          <div className="site-nav__account">
            {user ? (
              <button className="button button--secondary" type="button" onClick={signOut}>Sign out</button>
            ) : (
              <>
                <NavLink to="/login">Log in</NavLink>
                <NavLink className="button" to="/signup">Sign up</NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default function App() {
  const location = useLocation()
  const content = useRef(null)
  const previousPath = useRef(location.pathname)

  useLayoutEffect(() => {
    const changed = previousPath.current !== location.pathname
    previousPath.current = location.pathname
    const heading = content.current.querySelector('h1')
    if (heading) document.title = heading.textContent.trim() + ' | Fieldwork'
    if (changed) {
      const target = heading ?? content.current
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [location.pathname])

  function skipToContent(event) {
    event.preventDefault()
    content.current.focus()
  }

  return (
    <>
      <a className="skip-link" href="#content" onClick={skipToContent}>Skip to content</a>
      <SiteHeader />
      <main id="content" className="shell site-content" ref={content} tabIndex={-1}>
        <AppRoutes />
      </main>
      <footer className="shell site-footer">
        <span>Fieldwork</span>
        <span>Debasish Bihari · React Router, Auth &amp; Testing</span>
      </footer>
    </>
  )
}
