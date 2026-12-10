import { Route, Routes } from 'react-router-dom'
import AuthPage from '../pages/AuthPage.jsx'
import { About, Home, NotFound } from '../pages/PublicPages.jsx'
import { Dashboard, OrderDetails, Profile } from '../pages/WorkspacePages.jsx'
import RequireAuth from './RequireAuth.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:userId" element={<Profile />} />
        <Route path="/order/:orderId" element={<OrderDetails />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
