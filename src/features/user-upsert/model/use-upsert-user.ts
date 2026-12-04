import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  userKeys,
  usersApi,
  type CreateUserPayload,
  type UpdateUserPayload,
} from '@/entities/user';

export function useCreateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateUserPayload) => usersApi.create(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useUpdateUser(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateUserPayload) => usersApi.update(id, payload),
    onSuccess: (result) => {
      client.setQueryData(userKeys.detail(id), result.data);
      return client.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
