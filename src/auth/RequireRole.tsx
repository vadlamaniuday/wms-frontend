import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from './useAuth'
import { FullPageLoader } from '../components/FullPageLoader'
import { AccessDeniedPage } from '../pages/AccessDeniedPage'
import type { Role } from '../types'

export function RequireRole({ roles }: { roles: Role[] }) {
  const { user, initialising } = useAuth()

  if (initialising) {
    return <FullPageLoader label="Checking permissions…" />
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (!roles.includes(user.role)) {
    return <AccessDeniedPage />
  }
  return <Outlet />
}
