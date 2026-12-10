import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx'
import AppRoutes from '../routes/AppRoutes.jsx'
import { PAGES_ROUTE_KEY, restorePagesLocation } from '../routes/pagesLocation.js'
import App from '../App.jsx'

const requestedOrder = '/order/FW-1042?view=items#order-items-title'
const email = 'route.demo@example.com'
const password = 'sample-password-18'

function RouteControls() {
  const { user, logOut } = useAuth()
  const { pathname, search, hash, state } = useLocation()

  return (
    <>
      <Link to={requestedOrder}>Open the test order</Link>
      {user && <button type="button" onClick={logOut}>End the test session</button>}
      <output data-testid="current-route">{pathname + search + hash}</output>
      <output data-testid="return-route">{state?.from}</output>
    </>
  )
}

function renderRoutes(initialEntry) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <AppRoutes />
        <RouteControls />
      </AuthProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

test('restores a Pages deep link before BrowserRouter starts', () => {
  const base = '/React/auth-routing/'
  const original = base + 'order/FW-1042?view=items&sort=asc#order-items-title'
  const entry = new URL(base + '#' + new URLSearchParams({ [PAGES_ROUTE_KEY]: original }), 'https://pages.example')
  const history = { state: { key: 'existing' }, replaceState: jest.fn() }

  restorePagesLocation(base, entry, history)

  expect(history.replaceState).toHaveBeenCalledWith(history.state, '', original)
})

test('leaves normal Pages links and routes outside the assignment alone', () => {
  const base = '/React/auth-routing/'
  const history = { replaceState: jest.fn() }

  for (const path of [base, base + 'profile/example', '/React/task-manager/', base + '../task-manager/', '//example.org/auth-routing/']) {
    const entry = new URL(base + '#' + new URLSearchParams({ [PAGES_ROUTE_KEY]: path }), 'https://pages.example')
    if (path === base + 'profile/example') entry.pathname = path
    restorePagesLocation(base, entry, history)
  }

  expect(history.replaceState).not.toHaveBeenCalled()
})

test('exposes About and its counter without an account', () => {
  renderRoutes('/about')

  expect(screen.getByRole('heading', { name: 'About Fieldwork' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Counter' })).toBeInTheDocument()
})

test('moves focus to the new page heading when navigation renders it', () => {
  const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => {})
  try {
    render(<MemoryRouter><AuthProvider><App /></AuthProvider></MemoryRouter>)

    fireEvent.click(screen.getByRole('link', { name: 'About', exact: true }))

    expect(screen.getByRole('heading', { name: 'About Fieldwork' })).toHaveFocus()
  } finally {
    scroll.mockRestore()
  }
})

test('shows a fallback for an unknown path and links back home', async () => {
  const user = userEvent.setup()
  renderRoutes('/missing-route')

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Back to home' }))

  expect(screen.getByRole('heading', { name: 'Keep your orders in view.' })).toBeInTheDocument()
})

test('requires authentication and returns to the full requested order URL after login', async () => {
  const user = userEvent.setup()
  renderRoutes('/signup')

  await user.type(screen.getByLabelText('Email', { exact: true }), email)
  await user.type(screen.getByLabelText('Password', { exact: true }), password)
  await user.type(screen.getByLabelText('Confirm password', { exact: true }), password)
  await user.click(screen.getByRole('button', { name: 'Create account' }))

  expect(await screen.findByRole('heading', { name: 'Dashboard', exact: true })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'View profile' }))
  expect(screen.getByRole('heading', { name: 'Profile', exact: true })).toBeInTheDocument()
  expect(screen.getByText(email, { exact: true })).toBeInTheDocument()
  expect(screen.getByTestId('current-route')).toHaveTextContent(/^\/profile\/.+/)

  await user.click(screen.getByRole('button', { name: 'End the test session' }))
  await user.click(screen.getByRole('link', { name: 'Open the test order' }))

  expect(await screen.findByRole('heading', { name: 'Log in', exact: true })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Morning brew' })).not.toBeInTheDocument()
  expect(screen.getByTestId('current-route')).toHaveTextContent(/^\/login$/)
  expect(screen.getByTestId('return-route')).toHaveTextContent(requestedOrder)

  await user.type(screen.getByLabelText('Email', { exact: true }), email)
  await user.type(screen.getByLabelText('Password', { exact: true }), password)
  await user.click(screen.getByRole('button', { name: 'Log in', exact: true }))

  expect(await screen.findByRole('heading', { name: 'Morning brew' })).toBeInTheDocument()
  expect(screen.getByText('₹1,410', { exact: true })).toBeInTheDocument()
  expect(screen.getByTestId('current-route')).toHaveTextContent(requestedOrder)
})
