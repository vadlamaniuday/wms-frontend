import { apiRequest } from './client'
import type {
  DashboardSummary,
  HistoryResponse,
  Shuttle,
} from '../types'

export function getShuttle(): Promise<Shuttle> {
  return apiRequest<Shuttle>('/api/shuttle/')
}

export function getDashboardSummary(): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>('/api/dashboard/summary/')
}

export function getDashboardHistory(days = 7): Promise<HistoryResponse> {
  return apiRequest<HistoryResponse>(
    `/api/dashboard/history/?days=${encodeURIComponent(String(days))}`,
  )
}
