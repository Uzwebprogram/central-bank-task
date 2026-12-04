import type { RoleCode } from '@/shared/contracts';

export interface Role {
  id: number;
  code: RoleCode;
  name: string;
  description: string | null;
  isSystem: boolean;
}
