import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function RequireAuth() {
  const { user } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (user) return <Outlet />

  return <Navigate to="/login" replace state={{ from: pathname + search + hash }} />
}
