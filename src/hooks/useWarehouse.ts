import { useQuery } from '@tanstack/react-query'

import { getLocations, getPallet } from '../api/warehouse'

export const WAREHOUSE_QUERY_KEY = ['warehouse', 'locations'] as const

export function useWarehouse() {
  return useQuery({
    queryKey: WAREHOUSE_QUERY_KEY,
    queryFn: ({ signal }) => getLocations(signal),
    refetchInterval: 3_000,
    refetchIntervalInBackground: false,
  })
}

export function usePallet(palletId: number | undefined) {
  return useQuery({
    queryKey: ['pallet', palletId],
    queryFn: () => getPallet(palletId as number),
    enabled: Boolean(palletId),
    staleTime: 5_000,
  })
}
