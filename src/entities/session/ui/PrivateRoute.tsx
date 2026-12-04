import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '@/shared/config';
import { hasAnyRole, type RoleCode } from '@/shared/contracts';
import { FullPageSpinner } from '@/shared/ui';
import { useSession } from '../model/store';

interface PrivateRouteProps {
  /** Any one of these roles is enough. ADMIN passes every check. */
  roles?: RoleCode[];
}

/**
 * Route guard. It only hides screens; every API call is authorised again on
 * the server, so bypassing this in devtools gives nothing.
 */
export function PrivateRoute({ roles }: PrivateRouteProps) {
  const { status, user } = useSession();
  const location = useLocation();

  if (status === 'loading') return <FullPageSpinner />;
  if (!user) return <Navigate to={paths.login} replace state={{ from: location }} />;
  if (roles && !hasAnyRole(user.roles, roles)) {
    return <Navigate to={paths.forbidden} replace state={{ from: location, required: roles }} />;
  }
  return <Outlet />;
}
