import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { isEmailAddress, validateCredentials } from './validation.js'

const AuthContext = createContext(null)
const ACCOUNTS_KEY = 'fieldwork-demo-accounts-v1'
const SESSION_KEY = 'fieldwork-demo-session-v1'

function readStored(storage, key) {
  try {
    return JSON.parse(globalThis.window?.[storage]?.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function saveStored(storage, key, value) {
  try {
    const target = globalThis.window?.[storage]
    if (value === null) target?.removeItem(key)
    else target?.setItem(key, JSON.stringify(value))
  } catch {
    // The current session can continue in memory when storage is unavailable.
  }
}

function readAccounts() {
  const saved = readStored('localStorage', ACCOUNTS_KEY)
  if (!Array.isArray(saved)) return []

  return saved.filter(account => (
    typeof account?.id === 'string' && account.id.length > 0 &&
    typeof account.name === 'string' && account.name.length > 0 &&
    typeof account.email === 'string' && isEmailAddress(account.email) &&
    typeof account.salt === 'string' && /^[a-f0-9]{32}$/.test(account.salt) &&
    typeof account.verifier === 'string' && /^[a-f0-9]{64}$/.test(account.verifier)
  )).map(({ id, name, email, salt, verifier }) => ({ id, name, email, salt, verifier }))
}

function getName(email) {
  const localPart = email.split('@')[0]
  const words = localPart.split(/[._+-]+/).filter(Boolean)
  return words.map(word => word.replace(/^\p{L}/u, letter => letter.toUpperCase())).join(' ') || localPart
}

function publicUser({ id, email, name }) {
  return { id, email, name }
}

const encodeHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

function browserCrypto() {
  const crypto = globalThis.crypto
  if (!crypto?.subtle) throw new Error('Open this demo on HTTPS or localhost to sign in.')
  return crypto
}

async function passwordVerifier(password, salt) {
  const { subtle } = browserCrypto()
  const key = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bytes = Uint8Array.from(salt.match(/.{2}/g), value => Number.parseInt(value, 16))
  const bits = await subtle.deriveBits({ name: 'PBKDF2', salt: bytes, iterations: 210000, hash: 'SHA-256' }, key, 256)
  return encodeHex(new Uint8Array(bits))
}

function normalizeCredentials(values, mode) {
  const firstError = Object.values(validateCredentials(values, mode))[0]
  if (firstError) throw new Error(firstError)
  return { email: values.email.trim().toLowerCase(), password: values.password }
}

export function AuthProvider({ children }) {
  const accounts = useRef(null)
  if (accounts.current === null) accounts.current = readAccounts()
  const [user, setUser] = useState(() => {
    const sessionId = readStored('sessionStorage', SESSION_KEY)
    const account = accounts.current.find(item => item.id === sessionId)
    return account ? publicUser(account) : null
  })
  const request = useRef(0)

  useEffect(() => () => { request.current += 1 }, [])

  function ensureLatest(current) {
    if (current !== request.current) throw new Error('The earlier request was replaced. Try again.')
  }

  function startSession(account) {
    const profile = publicUser(account)
    saveStored('sessionStorage', SESSION_KEY, profile.id)
    setUser(profile)
    return profile
  }

  async function signUp(values) {
    const { email, password } = normalizeCredentials(values, 'signup')
    if (accounts.current.some(account => account.email.toLowerCase() === email)) {
      throw new Error('This email already has a demo account. Log in to continue.')
    }

    const current = ++request.current
    const crypto = browserCrypto()
    const salt = encodeHex(crypto.getRandomValues(new Uint8Array(16)))
    const verifier = await passwordVerifier(password, salt)
    ensureLatest(current)

    const account = { id: crypto.randomUUID(), email, name: getName(email), salt, verifier }
    accounts.current = [...accounts.current, account]
    saveStored('localStorage', ACCOUNTS_KEY, accounts.current)
    return startSession(account)
  }

  async function logIn(values) {
    const { email, password } = normalizeCredentials(values, 'login')
    const account = accounts.current.find(item => item.email.toLowerCase() === email)
    const mismatch = 'The email or password did not match a demo account.'
    if (!account) throw new Error(mismatch)

    const current = ++request.current
    const verifier = await passwordVerifier(password, account.salt)
    ensureLatest(current)
    if (verifier !== account.verifier) throw new Error(mismatch)

    return startSession(account)
  }

  function logOut() {
    request.current += 1
    saveStored('sessionStorage', SESSION_KEY, null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, signUp, logIn, logOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used within AuthProvider.')
  return auth
}
