import { useQuery } from '@tanstack/react-query';
import { getData } from '@/shared/api';
import type { Role } from '../model/types';

export const roleKeys = { all: ['roles'] as const };

export function useRoles() {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: () => getData<Role[]>('/roles'),
    staleTime: 10 * 60_000,
  });
}
