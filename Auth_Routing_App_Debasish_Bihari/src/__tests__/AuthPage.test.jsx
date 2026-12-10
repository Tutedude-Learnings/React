import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import AuthPage from '../pages/AuthPage.jsx'

jest.mock('../auth/AuthContext.jsx', () => ({ useAuth: jest.fn() }))

const profile = { id: 'demo-profile', email: 'demo@example.com', name: 'Demo' }

function renderForm(mode) {
  return render(
    <MemoryRouter initialEntries={[mode === 'signup' ? '/signup' : '/login']}>
      <Routes>
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/dashboard" element={<h1>Dashboard destination</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => useAuth.mockReset())

test('validates signup fields and submits valid credentials to the context', async () => {
  const user = userEvent.setup()
  const signUp = jest.fn().mockResolvedValue(profile)
  useAuth.mockReturnValue({ signUp })
  renderForm('signup')
  const email = screen.getByLabelText('Email', { exact: true })
  const password = screen.getByLabelText('Password', { exact: true })
  const confirmation = screen.getByLabelText('Confirm password', { exact: true })
  const submit = screen.getByRole('button', { name: 'Create account' })
  expect(submit).toBeDisabled()

  await user.type(email, 'bad-address')
  await user.type(password, 'short')
  await user.type(confirmation, 'different-value')
  await user.tab()

  expect(email).toHaveAccessibleDescription('Enter a valid email address.')
  expect(password).toHaveAccessibleDescription('Use at least 8 characters.')
  expect(confirmation).toHaveAccessibleDescription('The passwords must match.')
  expect(submit).toBeDisabled()
  expect(signUp).not.toHaveBeenCalled()

  await user.clear(email)
  await user.type(email, profile.email)
  await user.clear(password)
  await user.type(password, 'sample-password')
  await user.clear(confirmation)
  await user.type(confirmation, 'sample-password')
  expect(submit).toBeEnabled()
  await user.click(submit)

  expect(signUp).toHaveBeenCalledWith({ email: profile.email, password: 'sample-password' })
  expect(await screen.findByRole('heading', { name: 'Dashboard destination' })).toBeInTheDocument()
})

test('blocks a pending login, focuses its error, and allows a successful retry', async () => {
  const user = userEvent.setup()
  let rejectLogin
  const pending = new Promise((_resolve, reject) => { rejectLogin = reject })
  const logIn = jest.fn().mockReturnValueOnce(pending).mockResolvedValueOnce(profile)
  useAuth.mockReturnValue({ logIn })
  renderForm('login')
  const form = screen.getByRole('form', { name: 'Log in' })
  const email = screen.getByLabelText('Email', { exact: true })
  const password = screen.getByLabelText('Password', { exact: true })
  expect(screen.getByRole('button', { name: 'Log in', exact: true })).toBeDisabled()

  await user.type(email, profile.email)
  await user.type(password, 'incorrect')
  await user.click(screen.getByRole('button', { name: 'Log in', exact: true }))
  expect(form).toHaveAttribute('aria-busy', 'true')
  expect(screen.getByRole('button', { name: 'Logging in…' })).toBeDisabled()
  expect(email).toBeDisabled()
  expect(password).toBeDisabled()
  expect(logIn).toHaveBeenCalledTimes(1)

  await act(async () => { rejectLogin(new Error('The demo credentials did not match.')) })
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('The demo credentials did not match.')
  expect(alert).toHaveFocus()
  expect(form).toHaveAttribute('aria-busy', 'false')

  await user.clear(password)
  await user.type(password, 'sample-password')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Log in', exact: true }))

  expect(logIn).toHaveBeenNthCalledWith(2, { email: profile.email, password: 'sample-password' })
  expect(await screen.findByRole('heading', { name: 'Dashboard destination' })).toBeInTheDocument()
})
