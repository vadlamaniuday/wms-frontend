import { useQuery } from '@tanstack/react-query'

import {
  getDashboardHistory,
  getDashboardSummary,
  getShuttle,
} from '../api/dashboard'

export function useShuttle() {
  return useQuery({
    queryKey: ['shuttle'],
    queryFn: getShuttle,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: getDashboardSummary,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })
}

export function useDashboardHistory(days = 7) {
  return useQuery({
    queryKey: ['dashboard', 'history', days],
    queryFn: () => getDashboardHistory(days),
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })
}
