export const PAGES_ROUTE_KEY = 'fieldwork-route'

export function restorePagesLocation(base, location = window.location, history = window.history) {
  if (base === '/' || location.pathname !== base) return

  const route = new URLSearchParams(location.hash.slice(1)).get(PAGES_ROUTE_KEY)
  if (!route?.startsWith(base)) return

  const requested = new URL(route, location.origin)
  if (requested.origin !== location.origin || requested.pathname === base || !requested.pathname.startsWith(base)) return

  history.replaceState(history.state, '', requested.pathname + requested.search + requested.hash)
}
