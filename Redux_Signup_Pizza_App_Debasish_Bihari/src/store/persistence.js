export const ACCOUNT_STORAGE = 'forno-pizza-demo-accounts-v1'
export const SESSION_STORAGE = 'forno-pizza-demo-session-v1'
export const CART_STORAGE = 'forno-pizza-demo-cart-v1'

export function readStored(storage, key) {
  try {
    return JSON.parse(globalThis.window?.[storage]?.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export function writeStored(storage, key, value) {
  try {
    const target = globalThis.window?.[storage]
    if (value === null) target?.removeItem(key)
    else target?.setItem(key, JSON.stringify(value))
  } catch {
    // State remains usable in memory when storage is unavailable.
  }
}
