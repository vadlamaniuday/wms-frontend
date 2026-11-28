import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'

import { RequireAuth } from './auth/RequireAuth'
import { RequireRole } from './auth/RequireRole'
import { AppLayout } from './components/AppLayout'
import { AccessDeniedPage } from './pages/AccessDeniedPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'

const WarehousePage = lazy(() =>
  import('./pages/WarehousePage').then((module) => ({
    default: module.WarehousePage,
  })),
)
const ShuttlePage = lazy(() =>
  import('./pages/ShuttlePage').then((module) => ({
    default: module.ShuttlePage,
  })),
)
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
)
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((module) => ({
    default: module.UsersPage,
  })),
)

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<WarehousePage />} />
          <Route path="shuttle" element={<ShuttlePage />} />
          <Route element={<RequireRole roles={['ADMIN', 'AUDITOR']} />}>
            <Route path="dashboard" element={<DashboardPage />} />
          </Route>
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="forbidden" element={<AccessDeniedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
