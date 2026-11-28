import { expect } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

import { API_BASE_URL, getCredentials } from './env'
import type { DemoRole } from './env'

export { API_BASE_URL } from './env'

export interface ApiPallet {
  id: number
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  location: string | null
}

export interface ApiLocation {
  code: string
  status: 'transfer' | 'occupied' | 'free'
  pallet: ApiPallet | null
}

export interface LocationsResponse {
  locations: ApiLocation[]
  totals: {
    storage_locations: number
    occupied: number
    free: number
  }
}

export interface LoginResponse {
  token: string
  user: {
    id: number
    username: string
    role: string
  }
}

export interface LoadPayload {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  destination: string
}

export function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Token ${token}` }
}

export async function apiLogin(
  request: APIRequestContext,
  role: DemoRole,
): Promise<LoginResponse> {
  const credentials = getCredentials(role)
  const response = await request.post(`${API_BASE_URL}/api/auth/login/`, {
    data: credentials,
  })
  const body = await response.text()
  expect(response.status(), body).toBe(200)
  return JSON.parse(body) as LoginResponse
}

export async function apiGet<T>(
  request: APIRequestContext,
  token: string,
  path: string,
): Promise<T> {
  const response = await request.get(`${API_BASE_URL}${path}`, {
    headers: authHeaders(token),
  })
  const body = await response.text()
  expect(response.status(), body).toBe(200)
  return JSON.parse(body) as T
}

export async function getLocations(
  request: APIRequestContext,
  token: string,
): Promise<LocationsResponse> {
  return apiGet<LocationsResponse>(request, token, '/api/locations/')
}

export async function findFreeLocation(
  request: APIRequestContext,
  token: string,
): Promise<ApiLocation> {
  const data = await getLocations(request, token)
  const location = data.locations.find(
    (candidate) =>
      candidate.status === 'free' && !candidate.code.startsWith('A1'),
  )
  if (!location) {
    throw new Error('No free storage location is available for the test.')
  }
  return location
}

export async function loadPalletViaApi(
  request: APIRequestContext,
  token: string,
  payload: LoadPayload,
): Promise<ApiPallet> {
  const response = await request.post(`${API_BASE_URL}/api/operations/load/`, {
    headers: authHeaders(token),
    data: payload,
  })
  const body = await response.text()
  expect(response.status(), body).toBe(201)
  return (JSON.parse(body) as { pallet: ApiPallet }).pallet
}

export async function unloadLocation(
  request: APIRequestContext,
  token: string,
  code: string,
): Promise<void> {
  const response = await request.post(
    `${API_BASE_URL}/api/operations/unload/`,
    {
      headers: authHeaders(token),
      data: { location: code },
    },
  )
  expect([200, 400], await response.text()).toContain(response.status())
}

export async function cleanupPallet(
  request: APIRequestContext,
  token: string,
  palletNumber: string,
): Promise<void> {
  const data = await getLocations(request, token)
  const location = data.locations.find(
    (candidate) => candidate.pallet?.pallet_number === palletNumber,
  )
  if (location) {
    await unloadLocation(request, token, location.code)
  }
}

export function uniquePallet(prefix = 'E2E'): {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
} {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  return {
    pallet_number: `${prefix}-${stamp}`.toUpperCase(),
    barcode: `BC-${prefix}-${stamp}`.toUpperCase(),
    item_name: 'End-to-end test item',
    quantity: 7,
  }
}
