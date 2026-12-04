export type AuditAction =
  | 'user.create'
  | 'user.update'
  | 'user.roles'
  | 'user.block'
  | 'user.activate'
  | 'user.delete'
  | 'auth.login'
  | 'auth.logout'
  | 'auth.sessions_revoked';

export interface AuditEntry {
  id: string;
  action: AuditAction;
  actor: { id: string; name: string } | null;
  entity: string;
  entityId: string | null;
  target: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
}
