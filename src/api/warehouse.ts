import { apiRequest } from './client'
import type { LocationsResponse, Pallet } from '../types'

export function getLocations(signal?: AbortSignal): Promise<LocationsResponse> {
  return apiRequest<LocationsResponse>('/api/locations/', { signal })
}

export function getPallet(palletId: number): Promise<Pallet> {
  return apiRequest<Pallet>(`/api/pallets/${palletId}/`)
}

export interface LoadPayload {
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  destination: string
}

export interface LoadResponse {
  message: string
  pallet: Pallet
}

export function loadPallet(payload: LoadPayload): Promise<LoadResponse> {
  return apiRequest<LoadResponse>('/api/operations/load/', {
    method: 'POST',
    body: payload,
  })
}

export interface UnloadResponse {
  message: string
  released_pallet: Pallet
}

export function unloadPallet(location: string): Promise<UnloadResponse> {
  return apiRequest<UnloadResponse>('/api/operations/unload/', {
    method: 'POST',
    body: { location },
  })
}
