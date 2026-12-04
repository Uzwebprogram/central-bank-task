import type { RoleCode } from '@/shared/contracts';

export interface UserRole {
  id: number;
  code: RoleCode;
  name: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  isSystem: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: UserRole[];
}

export type UserStatusFilter = 'all' | 'active' | 'blocked';
export type UserSortField = 'name' | 'email' | 'createdAt' | 'lastLoginAt';

export interface UserListParams {
  page: number;
  limit: number;
  search?: string;
  role?: RoleCode;
  status?: Exclude<UserStatusFilter, 'all'>;
  sortBy?: UserSortField;
  order?: 'asc' | 'desc';
}

export interface UserStats {
  total: number;
  active: number;
  blocked: number;
  byRole: Record<RoleCode, number>;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleIds: number[];
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, 'roleIds'>> & { roleIds?: number[] };
