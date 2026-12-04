import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { setCsrfToken } from '@/shared/api';
import { hasAnyRole, type RoleCode, type SessionInfo, type SessionUser } from '@/shared/contracts';

type Status = 'loading' | 'authenticated' | 'guest';

interface SessionState {
  status: Status;
  user: SessionUser | null;
  setSession: (session: SessionInfo) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: 'loading',
  user: null,
  setSession: (session) => {
    setCsrfToken(session.csrfToken);
    set({ status: 'authenticated', user: session.user });
  },
  clear: () => {
    setCsrfToken(null);
    set({ status: 'guest', user: null });
  },
}));

export function useSession() {
  return useSessionStore(useShallow((s) => ({ status: s.status, user: s.user })));
}

export function useHasRole(...required: RoleCode[]): boolean {
  return useSessionStore((s) => (s.user ? hasAnyRole(s.user.roles, required) : false));
}
