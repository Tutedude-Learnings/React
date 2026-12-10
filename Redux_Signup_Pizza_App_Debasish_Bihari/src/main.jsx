import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider, useDispatch, useSelector } from 'react-redux'
import Account from './Account.jsx'
import Cart from './Cart.jsx'
import Checkout from './Checkout.jsx'
import Menu from './Menu.jsx'
import logo from './assets/forno.svg'
import { selectCart, selectSession, selectToast, store, uiActions } from './store/index.js'
import './app.css'

const routes = { menu: 'Menu', cart: 'Cart', signup: 'Account', checkout: 'Checkout' }

function readRoute() {
  const fragment = window.location.hash.slice(1)
  if (fragment === 'signup/checkout') return fragment
  return Object.hasOwn(routes, fragment) ? fragment : 'menu'
}

function App() {
  const [route, setRoute] = useState(readRoute)
  const page = route.split('/')[0]
  const { count } = useSelector(selectCart)
  const session = useSelector(selectSession)
  const toast = useSelector(selectToast)
  const dispatch = useDispatch()

  useEffect(() => {
    function handleNavigation() {
      setRoute(readRoute())
    }
    window.addEventListener('hashchange', handleNavigation)
    return () => window.removeEventListener('hashchange', handleNavigation)
  }, [])

  useEffect(() => {
    document.title = 'Forno Pizza | ' + routes[page]
  }, [page])

  useEffect(() => {
    function focusPage() {
      const title = document.querySelector('#content h1')
      if (!title) return
      title.tabIndex = -1
      title.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash) focusPage()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [route])

  function navigate(target) {
    window.location.hash = target
  }

  function skipToContent(event) {
    event.preventDefault()
    document.getElementById('content').focus()
  }

  return (
    <>
      <a className="skip-link" href="#content" onClick={skipToContent}>Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="#menu">
            <img src={logo} alt="" width="42" height="42" />
            <span>Forno <span className="brand__pizza">Pizza</span></span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#menu" aria-current={page === 'menu' ? 'page' : undefined}>Menu</a>
            <a href="#signup" aria-current={page === 'signup' ? 'page' : undefined}>
              {session ? 'Account' : 'Sign up'}
            </a>
            <a className="main-nav__cart" href="#cart" aria-current={page === 'cart' ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M4 8h16l1 12H3L4 8Z" strokeLinejoin="round" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
              </svg>
              <span>Cart</span>
              <span className="cart-count" aria-label={count === 1 ? '1 pizza' : count + ' pizzas'}>{count}</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="app-content" id="content" tabIndex={-1}>
        {page === 'menu' && <Menu navigate={navigate} />}
        {page === 'signup' && <Account navigate={navigate} returnToCheckout={route === 'signup/checkout'} />}
        {page === 'cart' && <Cart navigate={navigate} />}
        {page === 'checkout' && <Checkout navigate={navigate} requireAccount={() => navigate('signup/checkout')} />}
      </main>

      <div className={toast ? 'toast' : 'toast toast--empty'}>
        <p role="status" aria-atomic="true">{toast}</p>
        {toast && (
          <button type="button" aria-label="Dismiss notification" onClick={() => dispatch(uiActions.dismissToast())}>×</button>
        )}
      </div>

      <footer className="site-footer">
        <span>Forno Pizza</span>
        <span>Debasish Bihari · React &amp; Redux Toolkit</span>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>,
)
