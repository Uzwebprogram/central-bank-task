import { useEffect, type ReactNode } from 'react';
import { sessionApi, useSessionStore } from '@/entities/session';
import { onUnauthorized } from '@/shared/api';
import { paths } from '@/shared/config';

/** Restores the session from the httpOnly cookie once, on app start. */
export function SessionBootstrap({ children, onExpired }: { children: ReactNode; onExpired: (to: string) => void }) {
  const setSession = useSessionStore((s) => s.setSession);
  const clear = useSessionStore((s) => s.clear);

  useEffect(() => {
    let cancelled = false;
    sessionApi
      .get()
      .then((session) => !cancelled && setSession(session))
      .catch(() => !cancelled && clear());

    onUnauthorized(() => {
      if (useSessionStore.getState().status !== 'authenticated') return;
      clear();
      onExpired(`${paths.login}?error=session_expired`);
    });
    return () => {
      cancelled = true;
    };
  }, [setSession, clear, onExpired]);

  return <>{children}</>;
}
