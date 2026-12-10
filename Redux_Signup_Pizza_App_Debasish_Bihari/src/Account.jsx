import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  GENDER_OPTIONS,
  selectLogin,
  selectSession,
  selectSignup,
  submitLogin,
  submitSignup,
  userActions,
} from './store/index.js'

function descriptions(id, hint, error) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
}

function FieldMessages({ id, hint, error }) {
  return (
    <>
      {hint && <p className="account-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="error-text" id={`${id}-error`}>{error}</p>}
    </>
  )
}

function AccountField({ id, label, hint, error, inputRef, as: Control = 'input', children, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        {...inputProps}
        id={id}
        ref={inputRef}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptions(id, hint, error)}
      >
        {children}
      </Control>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  )
}

export default function Account({ navigate, returnToCheckout }) {
  const dispatch = useDispatch()
  const signup = useSelector(selectSignup)
  const login = useSelector(selectLogin)
  const session = useSelector(selectSession)
  const [mode, setMode] = useState('signup')
  const firstField = useRef(null)
  const pageHeading = useRef(null)
  const formAlert = useRef(null)
  const focusForm = useRef(false)
  const isSignup = mode === 'signup'
  const form = isSignup ? signup : login
  const isLoading = form.status === 'loading'
  const isValid = Object.keys(form.errors).length === 0
  const formError = !session && form.status === 'error' ? form.message : ''
  const resetAction = isSignup ? userActions.resetSignup : userActions.resetLogin
  const setFieldAction = isSignup ? userActions.setSignupField : userActions.setLoginField
  const touchFieldAction = isSignup ? userActions.touchSignupField : userActions.touchLoginField

  useEffect(() => {
    if (session) {
      pageHeading.current?.focus()
    } else if (focusForm.current) {
      firstField.current?.focus()
      focusForm.current = false
    }
  }, [mode, session])

  useEffect(() => {
    if (formError) formAlert.current?.focus()
  }, [formError])

  function changeMode(nextMode) {
    if (mode === nextMode || isLoading) return
    dispatch(resetAction())
    focusForm.current = true
    setMode(nextMode)
  }

  function reset(event) {
    event.preventDefault()
    if (isLoading) return
    dispatch(resetAction())
    firstField.current?.focus()
  }

  function submit(event) {
    event.preventDefault()
    if (isLoading || !isValid) return
    dispatch(isSignup ? submitSignup() : submitLogin())
  }

  function logout() {
    focusForm.current = true
    setMode('login')
    dispatch(userActions.logout())
  }

  const fieldError = name => form.touched[name] ? form.errors[name] : undefined

  function bind(name) {
    return {
      id: `${mode}-${name}`,
      name,
      value: form.values[name],
      disabled: isLoading,
      error: fieldError(name),
      onChange: event => dispatch(setFieldAction({ name, value: event.target.value })),
      onBlur: () => dispatch(touchFieldAction(name)),
    }
  }

  if (session) {
    const feedback = form.status === 'success' ? form.message : ''
    return (
      <section className="account-page" aria-labelledby="account-title">
        <header className="page-header">
          <p className="eyebrow">Forno account</p>
          <h1 id="account-title" ref={pageHeading} tabIndex={-1}>Your account</h1>
        </header>
        <div className="panel account-panel">
          <p className="notice" role="status">{feedback || 'You’re signed in to your demo account.'}</p>
          <dl className="account-details">
            <div><dt>Name</dt><dd>{session.name}</dd></div>
            <div><dt>Email</dt><dd>{session.email}</dd></div>
          </dl>
          <div className="account-actions">
            <button className="button" type="button" onClick={() => navigate(returnToCheckout ? 'checkout' : 'menu')}>
              {returnToCheckout ? 'Continue to checkout' : 'View the menu'}
            </button>
            <button className="button button--secondary" type="button" onClick={logout}>Log out</button>
          </div>
        </div>
      </section>
    )
  }

  const termsError = fieldError('terms')
  const heading = isSignup ? 'Create an account' : 'Log in'
  const submitLabel = isSignup ? 'Create account' : 'Sign in'
  const pendingLabel = isSignup ? 'Creating account…' : 'Signing in…'

  return (
    <section className="account-page" aria-labelledby="account-title">
      <header className="page-header">
        <p className="eyebrow">Forno account</p>
        <h1 id="account-title">{heading}</h1>
        <p>{isSignup
          ? 'Use fictional details to create a demo account in this browser.'
          : 'Sign in with the demo account you created in this browser.'}</p>
      </header>
      <div className="panel account-panel">
        <div className="account-switch" role="group" aria-label="Account options">
          <button
            className={isSignup ? 'button' : 'button button--secondary'}
            type="button"
            aria-pressed={isSignup}
            disabled={isLoading}
            onClick={() => changeMode('signup')}
          >
            Sign up
          </button>
          <button
            className={isSignup ? 'button button--secondary' : 'button'}
            type="button"
            aria-pressed={!isSignup}
            disabled={isLoading}
            onClick={() => changeMode('login')}
          >
            Log in
          </button>
        </div>
        <form aria-label={heading} aria-busy={isLoading} noValidate onReset={reset} onSubmit={submit}>
          {formError && (
            <p className="notice notice--error" ref={formAlert} role="alert" tabIndex={-1}>{formError}</p>
          )}
          <div className="field-grid">
            {isSignup && (
              <AccountField {...bind('name')} label="Full name" autoComplete="name" inputRef={firstField} />
            )}
            <AccountField
              {...bind('email')}
              label="Email"
              type="email"
              autoComplete="email"
              inputRef={isSignup ? undefined : firstField}
            />
            {isSignup && (
              <>
                <AccountField {...bind('phone')} label="Phone number" type="tel" autoComplete="tel" />
                <AccountField {...bind('gender')} label="Gender" as="select">
                  <option value="">Choose an option</option>
                  {GENDER_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </AccountField>
              </>
            )}
            <AccountField
              {...bind('password')}
              label="Password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              hint={isSignup ? 'Use 8 or more characters with uppercase, lowercase, a number, and a symbol.' : undefined}
            />
            {isSignup && (
              <>
                <AccountField
                  {...bind('confirmPassword')}
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                />
                <div className="field account-field--full">
                  <label className="account-terms" htmlFor="signup-terms">
                    <input
                      checked={form.values.terms}
                      disabled={isLoading}
                      id="signup-terms"
                      name="terms"
                      type="checkbox"
                      required
                      aria-invalid={termsError ? true : undefined}
                      aria-describedby={descriptions('signup-terms', null, termsError)}
                      onChange={event => dispatch(setFieldAction({ name: 'terms', value: event.target.checked }))}
                      onBlur={() => dispatch(touchFieldAction('terms'))}
                    />
                    <span>I accept the demo terms and conditions.</span>
                  </label>
                  <FieldMessages id="signup-terms" error={termsError} />
                </div>
              </>
            )}
          </div>
          <div className="account-actions">
            <button className="button" type="submit" disabled={isLoading || !isValid}>
              {isLoading ? pendingLabel : submitLabel}
            </button>
            <button className="button button--secondary" type="reset" disabled={isLoading}>Reset</button>
          </div>
        </form>
      </div>
    </section>
  )
}
