import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { User, UserListParams } from '../model/types';
import { usersApi } from './users-api';

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  stats: () => [...userKeys.all, 'stats'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
};

export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => usersApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useUserStats(enabled = true) {
  return useQuery({ queryKey: userKeys.stats(), queryFn: usersApi.stats, enabled });
}

export function useUser(id: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(id ?? ''),
    queryFn: () => usersApi.get(id as string),
    enabled: Boolean(id),
  });
}

type ListPage = Awaited<ReturnType<typeof usersApi.list>>;

/** Optimistically flips the status in every cached list and rolls back on error. */
export function useSetUserStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => usersApi.setStatus(id, isActive),
    onMutate: async ({ id, isActive }) => {
      await client.cancelQueries({ queryKey: userKeys.lists() });
      const snapshot = client.getQueriesData<ListPage>({ queryKey: userKeys.lists() });
      client.setQueriesData<ListPage>({ queryKey: userKeys.lists() }, (page) =>
        page ? { ...page, items: page.items.map((u) => (u.id === id ? { ...u, isActive } : u)) } : page,
      );
      return { snapshot };
    },
    onError: (_error, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => client.setQueryData(key, data));
    },
    onSettled: () => client.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useDeleteUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (user: Pick<User, 'id'>) => usersApi.remove(user.id),
    onMutate: async (user) => {
      await client.cancelQueries({ queryKey: userKeys.lists() });
      const snapshot = client.getQueriesData<ListPage>({ queryKey: userKeys.lists() });
      client.setQueriesData<ListPage>({ queryKey: userKeys.lists() }, (page) =>
        page
          ? {
              ...page,
              items: page.items.filter((u) => u.id !== user.id),
              meta: { ...page.meta, total: Math.max(0, page.meta.total - 1) },
            }
          : page,
      );
      return { snapshot };
    },
    onError: (_error, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => client.setQueryData(key, data));
    },
    onSettled: () => client.invalidateQueries({ queryKey: userKeys.all }),
  });
}
