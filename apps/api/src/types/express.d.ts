import type { RoleCode } from '@urm/shared';

declare global {
  namespace Express {
    interface AuthenticatedUser {
      id: string;
      keycloakId: string;
      email: string;
      firstName: string;
      lastName: string;
      roles: RoleCode[];
    }

    interface Request {
      user?: AuthenticatedUser;
      sessionIdHash?: Buffer;
    }
  }
}

export {};
