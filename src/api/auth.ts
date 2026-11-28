import { apiRequest } from './client'
import type { User } from '../types'

export interface LoginResponse {
  token: string
  user: User
}

export function loginRequest(
  username: string,
  password: string,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login/', {
    method: 'POST',
    body: { username, password },
    token: null,
  })
}

export function meRequest(): Promise<User> {
  return apiRequest<User>('/api/auth/me/')
}

export function logoutRequest(): Promise<void> {
  return apiRequest<void>('/api/auth/logout/', { method: 'POST' })
}
