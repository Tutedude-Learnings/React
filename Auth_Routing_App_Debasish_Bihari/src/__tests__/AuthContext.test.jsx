import { act, renderHook } from '@testing-library/react'
import { AuthProvider, useAuth } from '../auth/AuthContext.jsx'

const credentials = { email: 'Demo.Customer@example.com', password: 'sample-account-18' }

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

test('validates credentials before creating a demo account', async () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider })

  await expect(result.current.signUp({ email: 'invalid', password: 'short' }))
    .rejects.toThrow(/valid email/i)
  expect(result.current.user).toBeNull()
  expect(localStorage).toHaveLength(0)
})

test('creates an account asynchronously, restores its session, and checks credentials on login', async () => {
  const first = renderHook(useAuth, { wrapper: AuthProvider })
  expect(first.result.current.user).toBeNull()

  let profile
  await act(async () => {
    profile = await first.result.current.signUp(credentials)
  })
  expect(profile).toEqual({
    id: expect.any(String),
    email: 'demo.customer@example.com',
    name: 'Demo Customer',
  })
  expect(first.result.current.user).toEqual(profile)

  const saved = localStorage.getItem('fieldwork-demo-accounts-v1')
  expect(saved).not.toContain(credentials.password)
  expect(JSON.parse(saved)).toEqual([{
    ...profile,
    salt: expect.stringMatching(/^[a-f0-9]{32}$/),
    verifier: expect.stringMatching(/^[a-f0-9]{64}$/),
  }])

  first.unmount()
  const restored = renderHook(useAuth, { wrapper: AuthProvider })
  expect(restored.result.current.user).toEqual(profile)

  act(() => restored.result.current.logOut())
  expect(restored.result.current.user).toBeNull()
  expect(sessionStorage.getItem('fieldwork-demo-session-v1')).toBeNull()

  await expect(restored.result.current.logIn({ ...credentials, password: 'incorrect-password' }))
    .rejects.toThrow(/did not match/i)
  expect(restored.result.current.user).toBeNull()
  await expect(restored.result.current.signUp({
    ...credentials,
    email: 'DEMO.CUSTOMER@EXAMPLE.COM',
  })).rejects.toThrow(/already has a demo account/i)

  await act(async () => {
    await restored.result.current.logIn(credentials)
  })
  expect(restored.result.current.user).toEqual(profile)
})
