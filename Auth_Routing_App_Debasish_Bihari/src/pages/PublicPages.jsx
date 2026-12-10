import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import Counter from '../components/Counter.jsx'

export function Home() {
  const { user } = useAuth()

  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero__copy">
        <p className="eyebrow">Personal order workspace</p>
        <h1 id="home-title">Keep your orders in view.</h1>
        <p className="home-hero__description">Find order details and manage your profile in one place. Try the workspace with a demo account.</p>
        <div className="button-row">
          <Link className="button button--light" to={user ? '/dashboard' : '/signup'}>
            {user ? 'Open dashboard' : 'Create a demo account'}
          </Link>
          {!user && <Link className="button button--on-dark" to="/login">Log in</Link>}
        </div>
      </div>
      <aside className="workspace-preview" aria-labelledby="workspace-preview-title">
        <header className="workspace-preview__header">
          <div className="workspace-preview__mark" aria-hidden="true">F</div>
          <div>
            <h2 id="workspace-preview-title">Your workspace</h2>
            <p>{user ? 'Signed in as ' + user.name : 'Available after sign-in'}</p>
          </div>
        </header>
        <Link className="workspace-preview__link" to="/dashboard">
          <span><strong>Order history</strong><small>Find sample orders and itemized totals.</small></span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link className="workspace-preview__link" to="/profile">
          <span><strong>Account details</strong><small>View your profile and email address.</small></span>
          <span aria-hidden="true">↗</span>
        </Link>
      </aside>
    </section>
  )
}

export function About() {
  return (
    <div className="about-page">
      <header className="page-header">
        <h1>About Fieldwork</h1>
        <p>A React Router demo for order history, account details, and protected navigation.</p>
      </header>
      <div className="about-grid">
        <section className="panel about-notes" aria-labelledby="about-workspace">
          <h2 id="about-workspace">How the demo works</h2>
          <dl>
            <div>
              <dt>Routing</dt>
              <dd>Profiles and order details have their own URLs. Signed-out visitors return to the requested page after login.</dd>
            </div>
            <div>
              <dt>Authentication</dt>
              <dd>React Context manages the account, and demo profile data stays in this browser. Use fictional details.</dd>
            </div>
            <div>
              <dt>Component tests</dt>
              <dd>Jest and React Testing Library exercise the counter, account forms, and route protection.</dd>
            </div>
          </dl>
        </section>
        <Counter />
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <section className="panel empty-state">
      <p className="eyebrow">Error 404</p>
      <h1>Page not found</h1>
      <p>This address doesn’t match a page in Fieldwork.</p>
      <Link className="button" to="/">Back to home</Link>
    </section>
  )
}
