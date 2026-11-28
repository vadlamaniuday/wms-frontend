import { useQuery } from '@tanstack/react-query'

import { getUsers } from '../api/users'

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
    staleTime: 5_000,
  })
}
