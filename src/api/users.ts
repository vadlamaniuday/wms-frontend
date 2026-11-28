import { apiRequest } from './client'
import type { Role, User } from '../types'

export interface CreateUserPayload {
  username: string
  password: string
  role: Extract<Role, 'AUDITOR' | 'TECHNICIAN'>
}

export interface UpdateUserPayload {
  role?: Extract<Role, 'AUDITOR' | 'TECHNICIAN'>
  is_active?: boolean
}

export function getUsers(): Promise<User[]> {
  return apiRequest<User[]>('/api/users/')
}

export function createUser(payload: CreateUserPayload): Promise<User> {
  return apiRequest<User>('/api/users/', {
    method: 'POST',
    body: payload,
  })
}

export function updateUser(
  userId: number,
  payload: UpdateUserPayload,
): Promise<User> {
  return apiRequest<User>(`/api/users/${userId}/`, {
    method: 'PATCH',
    body: payload,
  })
}

export function resetUserPassword(
  userId: number,
  password: string,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/users/${userId}/password/`, {
    method: 'POST',
    body: { password },
  })
}
