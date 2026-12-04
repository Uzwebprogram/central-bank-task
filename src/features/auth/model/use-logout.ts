import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore } from '@/entities/session';
import { paths } from '@/shared/config';

export function useLogout() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const clear = useSessionStore((s) => s.clear);

  return async () => {
    const response = await sessionApi.logout().catch(() => null);
    const redirectTo = response?.data?.redirectTo;
    clear();
    client.clear();
    if (redirectTo) {
      window.location.assign(redirectTo);
      return;
    }
    navigate(paths.login, { replace: true, state: { loggedOut: true } });
  };
}
