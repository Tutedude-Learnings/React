import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import { ACCOUNT_STORAGE, SESSION_STORAGE, readStored } from './persistence.js'

export const GENDER_OPTIONS = [
  ['female', 'Woman'],
  ['male', 'Man'],
  ['nonbinary', 'Nonbinary'],
  ['self-describe', 'Another identity'],
  ['prefer-not-to-say', 'Prefer not to say'],
]

const signupValues = {
  name: '', email: '', phone: '', password: '', confirmPassword: '', gender: '', terms: false,
}
const loginValues = { email: '', password: '' }

function freshForm(values) {
  return { values, touched: {}, status: 'idle', message: '', requestId: null }
}

function validEmail(value) {
  const [local, domain, extra] = value.trim().split('@')
  if (!local || !domain || extra !== undefined) return false

  const labels = domain.split('.')
  return /^[\p{L}\p{N}\p{M}.!#$%&'*+\/=?^_\x60{|}~-]+$/u.test(local) &&
    !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') &&
    labels.length >= 2 &&
    labels.every(label => /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}-]*[\p{L}\p{N}\p{M}])?$/u.test(label))
}

export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: value => [...value].length >= 8 },
  { label: 'Uppercase letter', test: value => /\p{Lu}/u.test(value) },
  { label: 'Lowercase letter', test: value => /\p{Ll}/u.test(value) },
  { label: 'Number', test: value => /\p{Nd}/u.test(value) },
  { label: 'Symbol', test: value => /[\p{P}\p{S}]/u.test(value) },
]

function validateSignup(values) {
  const errors = {}
  const phone = values.phone.trim()
  const digits = phone.replace(/\D/g, '')

  if (!values.name.trim()) errors.name = 'Enter your name.'
  if (!validEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = 'Enter a phone number with 7 to 15 digits.'
  }
  if (!PASSWORD_RULES.every(rule => rule.test(values.password))) {
    errors.password = 'Meet all five password requirements.'
  }
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'The passwords must match.'
  if (!GENDER_OPTIONS.some(([option]) => option === values.gender)) errors.gender = 'Choose a gender option.'
  if (!values.terms) errors.terms = 'Accept the demo terms to continue.'

  return errors
}

function validateLogin(values) {
  const errors = {}
  if (!validEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!values.password) errors.password = 'Enter your password.'
  return errors
}

function restoreAccounts() {
  const stored = readStored('localStorage', ACCOUNT_STORAGE)
  if (!Array.isArray(stored)) return []

  const accounts = []
  for (const account of stored) {
    if (typeof account?.name !== 'string' || !account.name.trim() ||
      typeof account.email !== 'string' || !validEmail(account.email) ||
      typeof account.salt !== 'string' || !/^[a-f0-9]{32}$/.test(account.salt) ||
      typeof account.verifier !== 'string' || !/^[a-f0-9]{64}$/.test(account.verifier)) continue

    const email = account.email.trim().toLowerCase()
    if (!accounts.some(item => item.email === email)) {
      accounts.push({ name: account.name.trim(), email, salt: account.salt, verifier: account.verifier })
    }
  }
  return accounts
}

function publicProfile({ name, email }) {
  return { name, email }
}

function initialState() {
  const accounts = restoreAccounts()
  const requestedSession = readStored('sessionStorage', SESSION_STORAGE)
  const account = accounts.find(item => item.email === requestedSession?.email)
  return { signup: freshForm(signupValues), login: freshForm(loginValues), accounts,
    session: account ? publicProfile(account) : null }
}

const encodeHex = bytes => Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
const decodeHex = hex => Uint8Array.from(hex.match(/.{2}/g), value => Number.parseInt(value, 16))

async function passwordVerifier(password, salt) {
  const key = await globalThis.crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
  )
  const raw = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: decodeHex(salt), iterations: 210000, hash: 'SHA-256' }, key, 256,
  )
  return encodeHex(new Uint8Array(raw))
}

const allowAuth = (_, { getState }) => {
  const { signup, login } = getState().user
  return signup.status !== 'loading' && login.status !== 'loading'
}
const mockDelay = () => new Promise(resolve => setTimeout(resolve, 350))

export const submitSignup = createAsyncThunk('user/submitSignup', async (_, { getState, rejectWithValue }) => {
  const { signup, accounts } = getState().user
  const values = signup.values
  if (Object.keys(validateSignup(values)).length > 0) return rejectWithValue('Check the highlighted fields.')

  const email = values.email.trim().toLowerCase()
  if (accounts.some(account => account.email === email)) {
    return rejectWithValue('This demo email already has an account. Sign in to continue.')
  }

  try {
    const salt = encodeHex(globalThis.crypto.getRandomValues(new Uint8Array(16)))
    const [verifier] = await Promise.all([passwordVerifier(values.password, salt), mockDelay()])
    return { name: values.name.trim(), email, salt, verifier }
  } catch {
    return rejectWithValue('Demo signup is unavailable in this browser.')
  }
}, { condition: allowAuth })

export const submitLogin = createAsyncThunk('user/submitLogin', async (_, { getState, rejectWithValue }) => {
  const { login, accounts } = getState().user
  const values = login.values
  if (Object.keys(validateLogin(values)).length > 0) return rejectWithValue('Check the highlighted fields.')

  const account = accounts.find(item => item.email === values.email.trim().toLowerCase())
  if (!account) {
    await mockDelay()
    return rejectWithValue('The email or password did not match a demo account.')
  }

  try {
    const [verifier] = await Promise.all([passwordVerifier(values.password, account.salt), mockDelay()])
    if (verifier !== account.verifier) return rejectWithValue('The email or password did not match a demo account.')
    return publicProfile(account)
  } catch {
    return rejectWithValue('Demo sign-in is unavailable in this browser.')
  }
}, { condition: allowAuth })

function editField(form, name, value) {
  if (form.status === 'loading' || !Object.hasOwn(form.values, name) ||
    typeof value !== typeof form.values[name]) return

  form.values[name] = value
  form.status = 'idle'
  form.message = ''
}

function touchField(form, name) {
  if (Object.hasOwn(form.values, name)) form.touched[name] = true
}

function addSubmissionCases(builder, thunk, formName, defaults, message, onSuccess) {
  builder
    .addCase(thunk.pending, (state, action) => {
      const form = state[formName]
      form.status = 'loading'
      form.message = ''
      form.requestId = action.meta.requestId
      form.touched = Object.fromEntries(Object.keys(defaults).map(key => [key, true]))
    })
    .addCase(thunk.fulfilled, (state, action) => {
      if (state[formName].requestId !== action.meta.requestId) return

      onSuccess(state, action.payload)
      state[formName] = { ...freshForm(defaults), status: 'success', message }
    })
    .addCase(thunk.rejected, (state, action) => {
      const form = state[formName]
      if (form.requestId !== action.meta.requestId) return

      form.status = 'error'
      form.message = action.payload || 'The demo request did not complete. Try again.'
      form.requestId = null
    })
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setSignupField(state, { payload: { name, value } }) {
      editField(state.signup, name, value)
    },
    touchSignupField(state, { payload: name }) {
      touchField(state.signup, name)
    },
    resetSignup(state) {
      if (state.signup.status !== 'loading') state.signup = freshForm(signupValues)
    },
    setLoginField(state, { payload: { name, value } }) {
      editField(state.login, name, value)
    },
    touchLoginField(state, { payload: name }) {
      touchField(state.login, name)
    },
    resetLogin(state) {
      if (state.login.status !== 'loading') state.login = freshForm(loginValues)
    },
    logout(state) {
      state.session = null
      state.signup = freshForm(signupValues)
      state.login = freshForm(loginValues)
    },
  },
  extraReducers(builder) {
    addSubmissionCases(builder, submitSignup, 'signup', signupValues, 'Your demo account is ready.', (state, account) => {
      state.accounts.push(account)
      state.session = publicProfile(account)
    })
    addSubmissionCases(builder, submitLogin, 'login', loginValues, 'You are signed in.', (state, session) => {
      state.session = session
    })
  },
})

function summaryOfForm({ values, touched, status, message }, validate) {
  return { values, errors: validate(values), touched, status, message }
}

export const userActions = userSlice.actions
export const selectSession = state => state.user.session
export const selectSignup = createSelector([state => state.user.signup], form => summaryOfForm(form, validateSignup))
export const selectLogin = createSelector([state => state.user.login], form => summaryOfForm(form, validateLogin))
export default userSlice.reducer
