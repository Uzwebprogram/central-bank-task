import type { ReactNode } from 'react';
import type { RoleCode } from '@/shared/contracts';
import { useHasRole } from '../model/store';

interface PrivateComponentProps {
  roles: RoleCode[];
  fallback?: ReactNode;
  children: ReactNode;
}

/** Renders children only for users with one of the roles. */
export function PrivateComponent({ roles, fallback = null, children }: PrivateComponentProps) {
  const allowed = useHasRole(...roles);
  return <>{allowed ? children : fallback}</>;
}
