export const MIN_PASSWORD_LENGTH = 8

export function isEmailAddress(value) {
  const [localPart, domain, extra] = value.trim().split('@')
  if (!localPart || !domain || extra !== undefined) return false

  const labels = domain.split('.')
  return /^[\p{L}\p{N}\p{M}.!#$%&'*+\/=?^_\x60{|}~-]+$/u.test(localPart) &&
    !localPart.startsWith('.') && !localPart.endsWith('.') && !localPart.includes('..') &&
    labels.length >= 2 &&
    labels.every(label => /^[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}-]*[\p{L}\p{N}\p{M}])?$/u.test(label))
}

export function validateCredentials({ email, password }, mode) {
  const errors = {}
  if (!isEmailAddress(email)) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  else if (mode === 'signup' && [...password].length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  return errors
}

const DEFAULT_RETURN = '/dashboard'
const RETURN_ORIGIN = 'https://fieldwork.invalid'

export function resolveReturnPath(from) {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') ||
    /[\\\u0000-\u001f\u007f]/u.test(from)) return DEFAULT_RETURN

  try {
    const url = new URL(from, RETURN_ORIGIN)
    const path = decodeURIComponent(url.pathname)
    const normalized = path.toLowerCase().replace(/\/+$/, '')
    if (url.origin !== RETURN_ORIGIN || path.startsWith('//') ||
      /[\\\u0000-\u001f\u007f]/u.test(path) || ['/login', '/signup'].includes(normalized)) return DEFAULT_RETURN

    return url.pathname + url.search + url.hash
  } catch {
    return DEFAULT_RETURN
  }
}
