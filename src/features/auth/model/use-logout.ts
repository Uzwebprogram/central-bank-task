import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore } from '@/entities/session';
import { paths } from '@/shared/config';

export function useLogout() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const clear = useSessionStore((s) => s.clear);

  return async () => {
    let redirectTo: string | undefined;
    try {
      const { data } = await sessionApi.logout();
      redirectTo = data?.redirectTo;
    } catch {
      // the session may already be gone; local state is cleared anyway
    }
    clear();
    client.clear();
    if (redirectTo) {
      // Keycloak end-session endpoint closes the SSO session too
      window.location.assign(redirectTo);
      return;
    }
    navigate(paths.login, { replace: true, state: { loggedOut: true } });
  };
}
