import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '@/shared/config';
import { hasAnyRole, type RoleCode } from '@/shared/contracts';
import { FullPageSpinner } from '@/shared/ui';
import { useSession } from '../model/store';

interface PrivateRouteProps {
  roles?: RoleCode[];
}

export function PrivateRoute({ roles }: PrivateRouteProps) {
  const { status, user } = useSession();
  const location = useLocation();

  if (status === 'loading') return <FullPageSpinner screen />;
  if (!user) return <Navigate to={paths.login} replace state={{ from: location }} />;
  if (roles && !hasAnyRole(user.roles, roles)) {
    return <Navigate to={paths.forbidden} replace state={{ from: location, required: roles }} />;
  }
  return <Outlet />;
}
