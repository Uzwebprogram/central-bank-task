import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore } from '@/entities/session';
import { paths } from '@/shared/config';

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
    const response = await sessionApi.logout().catch(() => null);
    const redirectTo = response?.data?.redirectTo;
    clear();
    client.clear();
    if (redirectTo) {
      window.location.assign(redirectTo);
      return;
    }
    running.current = false;
    setPending(false);
    navigate(paths.login, { replace: true, state: { loggedOut: true } });
  };

  return { logout, pending };
}
