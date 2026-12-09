import { useEffect, useRef, useState } from 'react'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  gender: '',
  terms: false,
}

const genderOptions = [
  ['female', 'Woman'],
  ['male', 'Man'],
  ['nonbinary', 'Nonbinary'],
  ['self-describe', 'Another identity'],
  ['prefer-not-to-say', 'Prefer not to say'],
]

const passwordRules = [
  password => [...password].length >= 8,
  password => /\p{Lu}/u.test(password),
  password => /\p{Ll}/u.test(password),
  password => /\p{Nd}/u.test(password),
  password => /[\p{P}\p{S}]/u.test(password),
]

function validEmail(value) {
  const [local, domain, extra] = value.trim().split('@')
  if (!local || !domain || extra !== undefined) return false

  const labels = domain.split('.')
  return /^[\p{L}\p{N}\p{M}.!#$%&'*+\/=?^_`{|}~-]+$/u.test(local) &&
    !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') &&
    labels.length >= 2 &&
    labels.every(label => /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}-]*[\p{L}\p{N}\p{M}])?$/u.test(label))
}

function validPhone(value) {
  const phone = value.trim()
  const digits = phone.replace(/\D/g, '')
  return /^\+?[\d\s().-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15
}

function validate(values, rulesMet) {
  const errors = {}

  if (!values.name.trim()) errors.name = 'Enter your name.'
  if (!validEmail(values.email)) errors.email = 'Enter a valid email address.'
  if (!validPhone(values.phone)) errors.phone = 'Enter a phone number with 7 to 15 digits.'
  if (!genderOptions.some(([value]) => value === values.gender)) errors.gender = 'Choose an option.'
  if (rulesMet !== passwordRules.length) errors.password = 'Meet all five password requirements.'
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'The passwords must match.'
  if (!values.terms) errors.terms = 'Accept the demo terms to continue.'

  return errors
}

const fieldId = name => `registration-${name}`

function descriptionIds(name, hint, error) {
  const id = fieldId(name)
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
}

function FieldMessages({ name, hint, error }) {
  const id = fieldId(name)

  return (
    <>
      {hint && <div className="field-hint" id={`${id}-hint`}>{hint}</div>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </>
  )
}

function TextField({ name, label, error, hint, inputRef, ...inputProps }) {
  const id = fieldId(name)

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        ref={inputRef}
        id={id}
        name={name}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionIds(name, hint, error)}
      />
      <FieldMessages name={name} hint={hint} error={error} />
    </div>
  )
}

function PasswordGuidance({ rulesMet }) {
  return (
    <>
      <span>Use 8 or more characters, with uppercase, lowercase, a number, and a symbol.</span>
      <div className="password-tools">
        <progress aria-label="Password rules met" max={passwordRules.length} value={rulesMet} />
        <span>{rulesMet} of {passwordRules.length} rules met</span>
      </div>
    </>
  )
}

export default function RegistrationForm() {
  const [values, setValues] = useState(emptyForm)
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('editing')
  const nameInput = useRef(null)
  const successHeading = useRef(null)
  const submissionTimer = useRef(null)
  const focusAfterRestart = useRef(false)
  const rulesMet = passwordRules.filter(rule => rule(values.password)).length
  const errors = validate(values, rulesMet)
  const isSubmitting = status === 'submitting'
  const isValid = Object.keys(errors).length === 0
  const visibleError = name => touched[name] ? errors[name] : undefined

  useEffect(() => () => window.clearTimeout(submissionTimer.current), [])

  useEffect(() => {
    if (status === 'success') {
      successHeading.current?.focus()
    } else if (focusAfterRestart.current) {
      nameInput.current?.focus()
      focusAfterRestart.current = false
    }
  }, [status])

  function updateField(name, value) {
    setValues(current => ({ ...current, [name]: value }))
  }

  function touchField(name) {
    setTouched(current => current[name] ? current : { ...current, [name]: true })
  }

  function bind(name) {
    return {
      value: values[name],
      onChange: event => updateField(name, event.target.value),
      onBlur: () => touchField(name),
      disabled: isSubmitting,
    }
  }

  function clearFields() {
    setValues(emptyForm)
    setTouched({})
  }

  function reset(event) {
    event.preventDefault()
    if (isSubmitting) return
    clearFields()
    nameInput.current?.focus()
  }

  function submit(event) {
    event.preventDefault()
    if (!isValid || submissionTimer.current !== null) return

    setStatus('submitting')
    submissionTimer.current = window.setTimeout(() => {
      submissionTimer.current = null
      clearFields()
      setStatus('success')
    }, 650)
  }

  function startAgain() {
    focusAfterRestart.current = true
    setStatus('editing')
  }

  if (status === 'success') {
    return (
      <div className="form-card success-panel">
        <h2 ref={successHeading} tabIndex={-1}>Demo registration complete</h2>
        <p>Your sample registration passed all validation checks.</p>
        <button className="button button-primary" type="button" onClick={startAgain}>
          Start a new registration
        </button>
      </div>
    )
  }

  const genderError = visibleError('gender')
  const termsError = visibleError('terms')
  const termsHint = 'This practice form checks your details locally and clears them after submission.'

  return (
    <form className="form-card" aria-label="Demo registration" aria-busy={isSubmitting} noValidate onSubmit={submit} onReset={reset}>
      <div className="form-grid">
        <TextField
          {...bind('name')}
          inputRef={nameInput}
          name="name"
          label="Full name"
          autoComplete="name"
          placeholder="Your full name"
          error={visibleError('name')}
        />
        <TextField
          {...bind('email')}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          error={visibleError('email')}
        />
        <TextField
          {...bind('phone')}
          name="phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          error={visibleError('phone')}
        />
        <div className="field">
          <label htmlFor={fieldId('gender')}>Gender</label>
          <select
            {...bind('gender')}
            id={fieldId('gender')}
            name="gender"
            required
            aria-invalid={genderError ? true : undefined}
            aria-describedby={descriptionIds('gender', null, genderError)}
          >
            <option value="">Choose an option</option>
            {genderOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <FieldMessages name="gender" error={genderError} />
        </div>
        <TextField
          {...bind('password')}
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          error={visibleError('password')}
          hint={<PasswordGuidance rulesMet={rulesMet} />}
        />
        <TextField
          {...bind('confirmPassword')}
          name="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={visibleError('confirmPassword')}
        />
        <div className="field field-wide">
          <label className="field-check" htmlFor={fieldId('terms')}>
            <input
              id={fieldId('terms')}
              name="terms"
              type="checkbox"
              required
              disabled={isSubmitting}
              checked={values.terms}
              onChange={event => updateField('terms', event.target.checked)}
              onBlur={() => touchField('terms')}
              aria-invalid={termsError ? true : undefined}
              aria-describedby={descriptionIds('terms', termsHint, termsError)}
            />
            <span>I accept the demo terms and conditions.</span>
          </label>
          <FieldMessages name="terms" hint={termsHint} error={termsError} />
        </div>
      </div>
      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
        <button className="button button-secondary" type="reset" disabled={isSubmitting}>Reset</button>
      </div>
    </form>
  )
}
