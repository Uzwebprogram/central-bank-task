import { getData, getPage, send } from '@/shared/api';
import type { CreateUserPayload, UpdateUserPayload, User, UserListParams, UserStats } from '../model/types';

export const usersApi = {
  list: (params: UserListParams) => getPage<User>('/users', params),
  stats: () => getData<UserStats>('/users/stats'),
  get: (id: string) => getData<User>(`/users/${id}`),
  create: (payload: CreateUserPayload) => send<User>('post', '/users', payload),
  update: (id: string, payload: UpdateUserPayload) => send<User>('patch', `/users/${id}`, payload),
  setStatus: (id: string, isActive: boolean) => send<User>('patch', `/users/${id}/status`, { isActive }),
  remove: (id: string) => send<null>('delete', `/users/${id}`),
};
