import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { MIN_PASSWORD_LENGTH, resolveReturnPath, validateCredentials } from '../auth/validation.js'

const emptyValues = { email: '', password: '', confirmPassword: '' }

function AuthForm({ mode }) {
  const signup = mode === 'signup'
  const { signUp, logIn } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const destination = resolveReturnPath(location.state?.from)
  const [values, setValues] = useState(emptyValues)
  const [touched, setTouched] = useState({})
  const [pending, setPending] = useState(false)
  const [formError, setFormError] = useState(null)
  const alert = useRef(null)
  const mounted = useRef(true)
  const submitting = useRef(false)

  const errors = validateCredentials(values, mode)
  if (signup && !values.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (signup && values.confirmPassword !== values.password) errors.confirmPassword = 'The passwords must match.'
  const valid = Object.keys(errors).length === 0

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  useEffect(() => {
    if (formError) alert.current?.focus()
  }, [formError])

  function updateField(event) {
    const { name, value } = event.currentTarget
    setValues(current => ({ ...current, [name]: value }))
    setFormError(null)
  }

  function touchField(event) {
    const { name } = event.currentTarget
    setTouched(current => current[name] ? current : { ...current, [name]: true })
  }

  async function submit(event) {
    event.preventDefault()
    if (!valid || submitting.current) return

    submitting.current = true
    setPending(true)
    setFormError(null)
    try {
      const authenticate = signup ? signUp : logIn
      await authenticate({ email: values.email, password: values.password })
      if (mounted.current) {
        setValues(emptyValues)
        navigate(destination, { replace: true })
      }
    } catch (error) {
      if (mounted.current) setFormError({ message: error instanceof Error ? error.message : 'Try again to continue.' })
    } finally {
      submitting.current = false
      if (mounted.current) setPending(false)
    }
  }

  function field(name, label, type, autoComplete, hint) {
    const error = touched[name] && errors[name]
    const id = `fieldwork-${name}`
    const description = error ? `${id}-error` : hint ? `${id}-hint` : undefined

    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          name={name}
          type={type}
          value={values[name]}
          autoComplete={autoComplete}
          onChange={updateField}
          onBlur={touchField}
          aria-invalid={error ? true : undefined}
          aria-describedby={description}
          disabled={pending}
          required
        />
        {error ? (
          <p className="field-error" id={description}>{error}</p>
        ) : hint ? (
          <p id={description}>{hint}</p>
        ) : null}
      </div>
    )
  }

  return (
    <section className="auth-page" aria-labelledby="fieldwork-auth-title">
      <header className="auth-intro">
        <p className="eyebrow">Fieldwork account</p>
        <h1 id="fieldwork-auth-title">{signup ? 'Create an account' : 'Log in'}</h1>
        <p>{signup ? 'Use sample details to set up your order workspace.' : 'Access your dashboard and orders.'}</p>
      </header>

      <form className="panel auth-card" onSubmit={submit} aria-labelledby="fieldwork-auth-title" aria-busy={pending} noValidate>
        {formError && <div className="form-alert" role="alert" tabIndex={-1} ref={alert}>{formError.message}</div>}

        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Password', 'password', signup ? 'new-password' : 'current-password',
          signup ? `Use at least ${MIN_PASSWORD_LENGTH} characters.` : undefined)}
        {signup && field('confirmPassword', 'Confirm password', 'password', 'new-password')}

        <button className="button" type="submit" disabled={!valid || pending}>
          {pending ? (signup ? 'Creating account…' : 'Logging in…') : (signup ? 'Create account' : 'Log in')}
        </button>
        <p className="auth-switch">
          {signup ? 'Already have an account? ' : 'New to Fieldwork? '}
          <Link to={signup ? '/login' : '/signup'} state={{ from: destination }}>
            {signup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </form>
    </section>
  )
}

export default function AuthPage({ mode }) {
  return <AuthForm key={mode} mode={mode} />
}
