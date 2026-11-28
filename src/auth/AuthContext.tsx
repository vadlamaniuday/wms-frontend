import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { loginRequest, logoutRequest, meRequest } from '../api/auth'
import { getStoredToken, storeToken } from '../api/client'
import { AuthContext } from './auth-context'
import type { Role, User } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initialising, setInitialising] = useState(
    () => Boolean(getStoredToken()),
  )

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      return
    }

    let cancelled = false
    meRequest()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile)
        }
      })
      .catch(() => {
        if (!cancelled) {
          storeToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setInitialising(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      storeToken(null)
      setUser(null)
    }
    window.addEventListener('wms:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('wms:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const result = await loginRequest(username, password)
    storeToken(result.token)
    setUser(result.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // The local session is cleared even if the API is unreachable.
    } finally {
      storeToken(null)
      setUser(null)
    }
  }, [])

  const hasRole = useCallback(
    (...roles: Role[]) => Boolean(user && roles.includes(user.role)),
    [user],
  )

  const value = useMemo(
    () => ({ user, initialising, login, logout, hasRole }),
    [user, initialising, login, logout, hasRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
