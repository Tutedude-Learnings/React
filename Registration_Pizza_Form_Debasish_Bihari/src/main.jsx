import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import PizzaOrder from './PizzaOrder.jsx'
import RegistrationForm from './RegistrationForm.jsx'
import pizzaPhoto from './assets/pizza-hero.jpg'
import './app.css'

function activeView() {
  return window.location.hash === '#register' ? 'register' : 'pizza'
}

function App() {
  const [view, setView] = useState(activeView)

  useEffect(() => {
    function followNavigation() {
      setView(activeView())
      window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', followNavigation)
    return () => window.removeEventListener('hashchange', followNavigation)
  }, [])

  function skipToContent(event) {
    event.preventDefault()
    document.getElementById('main-content')?.focus()
  }

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>Skip to content</a>
      <header className="site-header">
        <div className="frame header-inner">
          <a className="wordmark" href="#pizza">
            <span className="logo-mark" aria-hidden="true">M</span>
            <span>Mario’s Pizza</span>
          </a>
          <nav className="site-nav" aria-label="Forms">
            <a href="#pizza" aria-current={view === 'pizza' ? 'page' : undefined}>Order pizza</a>
            <a href="#register" aria-current={view === 'register' ? 'page' : undefined}>Register</a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="frame workspace" tabIndex={-1}>
        <section aria-labelledby="pizza-heading" hidden={view !== 'pizza'}>
          <header className="order-hero">
            <div className="order-hero-text">
              <h1 id="pizza-heading">Build your pizza</h1>
              <p>Review your choices and total before placing a demo order.</p>
            </div>
            <img
              src={pizzaPhoto}
              alt="Stone-baked pizza with mozzarella and basil"
              width="1672"
              height="941"
              fetchPriority={view === 'pizza' ? 'high' : 'auto'}
            />
          </header>
          <PizzaOrder />
        </section>

        <section className="registration-layout" aria-labelledby="registration-heading" hidden={view !== 'register'}>
          <header className="registration-intro">
            <div>
              <h1 id="registration-heading">Create an account</h1>
              <p>Try the registration form with sample details.</p>
            </div>
            <img src={pizzaPhoto} alt="" width="1672" height="941" />
          </header>
          <RegistrationForm />
        </section>
      </main>

      <footer className="frame site-footer">Debasish Bihari · React Forms &amp; Validation</footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
