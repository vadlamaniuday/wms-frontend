import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from './useAuth'
import { FullPageLoader } from '../components/FullPageLoader'

export function RequireAuth() {
  const { user, initialising } = useAuth()
  const location = useLocation()

  if (initialising) {
    return <FullPageLoader label="Checking your session…" />
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <Outlet />
}
