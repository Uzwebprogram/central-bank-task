import { getData, http, send } from '@/shared/api';
import type { SessionInfo } from '@/shared/contracts';

export interface ActiveSession {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastSeenAt: string;
  current: boolean;
}

export interface Credentials {
  email: string;
  password: string;
}

export const sessionApi = {
  get: () => getData<SessionInfo>('/auth/session'),

  /** The backend checks the password against Keycloak and answers with an httpOnly session cookie. */
  login: (credentials: Credentials) => send<SessionInfo>('post', '/auth/login', credentials),

  logout: () => send<{ redirectTo?: string }>('post', '/auth/logout'),

  listActive: () => getData<ActiveSession[]>('/auth/sessions'),

  revokeOthers: () => send<{ revoked: number }>('delete', '/auth/sessions'),

  ping: () => http.head('/health'),
};
