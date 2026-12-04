import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore } from '@/entities/session';
import { paths } from '@/shared/config';

/** Signs out once, however many times it is clicked, and reports when it is running. */
export function useLogout() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const clear = useSessionStore((s) => s.clear);
  const [pending, setPending] = useState(false);
  const running = useRef(false);

  const logout = async () => {
    if (running.current) return;
    running.current = true;
    setPending(true);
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
    running.current = false;
    setPending(false);
    navigate(paths.login, { replace: true, state: { loggedOut: true } });
  };

  return { logout, pending };
}
