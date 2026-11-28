export type Role = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN'

export interface User {
  id: number
  username: string
  role: Role
  role_display: string
  is_active: boolean
  date_joined: string
  last_login: string | null
}

export interface PalletSummary {
  id: number
  pallet_number: string
  item_name: string
  quantity: number
  loaded_at: string
}

export interface Pallet {
  id: number
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  status: 'IN_STORAGE' | 'REMOVED'
  location: string | null
  loaded_by: string | null
  loaded_at: string
  removed_at: string | null
  last_location_code: string
}

export type LocationStatus = 'transfer' | 'occupied' | 'free'

export interface WarehouseLocation {
  code: string
  row: number
  column: string
  is_transfer: boolean
  status: LocationStatus
  pallet: PalletSummary | null
}

export interface LocationsResponse {
  locations: WarehouseLocation[]
  totals: {
    storage_locations: number
    occupied: number
    free: number
  }
  server_time: string
}

export interface Shuttle {
  id: number
  identifier: string
  status: 'IDLE' | 'MOVING' | 'CHARGING' | 'MAINTENANCE'
  status_display: string
  battery_percent: number
  updated_at: string
}

export interface Movement {
  id: number
  kind: 'LOAD' | 'UNLOAD'
  kind_display: string
  pallet_number: string
  barcode: string
  item_name: string
  quantity: number
  from_location: string
  to_location: string
  actor: string | null
  created_at: string
}

export interface RowBreakdown {
  row: number
  storage_locations: number
  occupied: number
  free: number
}

export interface DashboardSummary {
  storage_locations: number
  occupied: number
  free: number
  total_pallets: number
  total_units: number
  utilization_percent: number
  row_breakdown: RowBreakdown[]
  oldest_pallet: Pallet | null
  recent_movements: Movement[]
  generated_at: string
}

export interface HistoryPoint {
  date: string
  occupied: number | null
  free: number | null
  total: number
  source: 'live' | 'snapshot' | 'missing'
}

export interface HistoryResponse {
  days: number
  window_start: string
  window_end: string
  points: HistoryPoint[]
  generated_at: string
}
