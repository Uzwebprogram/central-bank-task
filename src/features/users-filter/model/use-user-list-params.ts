import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { UserListParams, UserSortField, UserStatusFilter } from '@/entities/user';
import { isRoleCode } from '@/shared/contracts';

const SORT_FIELDS: UserSortField[] = ['name', 'email', 'createdAt', 'lastLoginAt'];
export const USERS_PAGE_SIZE = 10;

export interface UserFilters {
  page: number;
  search: string;
  role: UserListParams['role'];
  status: UserStatusFilter;
  sortBy: UserSortField;
  order: 'asc' | 'desc';
}

/** Filters live in the URL, so a refreshed or shared link keeps the same view. */
export function useUserListParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: UserFilters = useMemo(() => {
    const page = Number(searchParams.get('page'));
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const sortBy = searchParams.get('sortBy') as UserSortField | null;
    return {
      page: Number.isInteger(page) && page > 0 ? page : 1,
      search: searchParams.get('q') ?? '',
      role: isRoleCode(role) ? role : undefined,
      status: status === 'active' || status === 'blocked' ? status : 'all',
      sortBy: sortBy && SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt',
      order: searchParams.get('order') === 'asc' ? 'asc' : 'desc',
    };
  }, [searchParams]);

  const update = useCallback(
    (patch: Partial<UserFilters>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const merged = { ...filters, ...patch };
          // any filter change except paging goes back to page 1
          if (!('page' in patch)) merged.page = 1;
          const set = (key: string, value: string | undefined, fallback?: string) => {
            if (!value || value === fallback) next.delete(key);
            else next.set(key, value);
          };
          set('page', String(merged.page), '1');
          set('q', merged.search.trim());
          set('role', merged.role);
          set('status', merged.status, 'all');
          set('sortBy', merged.sortBy, 'createdAt');
          set('order', merged.order, 'desc');
          return next;
        },
        { replace: true },
      );
    },
    [filters, setSearchParams],
  );

  const reset = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  const apiParams: UserListParams = {
    page: filters.page,
    limit: USERS_PAGE_SIZE,
    search: filters.search.trim() || undefined,
    role: filters.role,
    status: filters.status === 'all' ? undefined : filters.status,
    sortBy: filters.sortBy,
    order: filters.order,
  };

  const hasFilters = Boolean(filters.search.trim() || filters.role || filters.status !== 'all');

  return { filters, apiParams, update, reset, hasFilters };
}
