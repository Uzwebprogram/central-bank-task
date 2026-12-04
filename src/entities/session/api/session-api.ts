import { getData, http, send } from '@/shared/api';
import { env } from '@/shared/config';
import type { SessionInfo } from '@/shared/contracts';

export interface ActiveSession {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
}

export const sessionApi = {
  get: () => getData<SessionInfo>('/auth/session'),

  login(returnTo = '/') {
    const target = `${env.apiBase}/auth/login?returnTo=${encodeURIComponent(returnTo)}`;
    window.location.assign(target);
  },

  demoLogin: (email: string) => send<SessionInfo>('post', '/auth/demo-login', { email }),

  logout: () => send<{ redirectTo?: string }>('post', '/auth/logout'),

  listActive: () => getData<ActiveSession[]>('/auth/sessions'),

  revokeOthers: () => send<{ revoked: number }>('delete', '/auth/sessions'),

  ping: () => http.head('/health'),
};
