import { Empty, Pagination, Skeleton } from 'antd';
import {
  Ban,
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  ShieldOff,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuditLog, type AuditAction } from '@/entities/audit';
import { formatDateTime, useFitRows, usePagination } from '@/shared/lib';
import { Card, PageHeader } from '@/shared/ui';

const KIND: Record<AuditAction, [string, string, LucideIcon]> = {
  'user.create': ['var(--ok-bg)', 'var(--ok-fg)', Plus],
  'user.update': ['var(--p50)', 'var(--pt)', Pencil],
  'user.roles': ['var(--role-reports-bg)', 'var(--role-reports-fg)', KeyRound],
  'user.block': ['var(--wt-bg)', 'var(--wt-fg)', Ban],
  'user.activate': ['var(--ok-bg)', 'var(--ok-fg)', CheckCircle2],
  'user.delete': ['var(--no-bg)', 'var(--no-fg)', Trash2],
  'auth.login': ['var(--p50)', 'var(--pt)', LogIn],
  'auth.logout': ['var(--hov)', 'var(--fg2)', LogOut],
  'auth.sessions_revoked': ['var(--wt-bg)', 'var(--wt-fg)', ShieldOff],
};

export function AuditPage() {
  const { t } = useTranslation();
  const [fitRows, fit] = useFitRows({ row: '[data-row]', rowHeight: 76, chrome: 260 });
  const { page, pageSize, sizes, onChange } = usePagination(fit);
  const query = useAuditLog({ page, limit: pageSize });
  const items = query.data?.items ?? [];

  return (
    <>
      <PageHeader title={t('audit.title')} />
      <Card flush fill>
        <div
          ref={fitRows}
          style={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}
        >
          {query.isLoading ? (
            <div style={{ padding: 22 }}>
              <Skeleton active avatar paragraph={{ rows: 6 }} />
            </div>
          ) : items.length === 0 ? (
            <Empty style={{ padding: 40 }} description={t('audit.empty')} />
          ) : (
            items.map((entry) => {
              const [bg, fg, Icon] = KIND[entry.action] ?? KIND['user.update'];
              return (
                <div
                  key={entry.id}
                  data-row
                  style={{
                    display: 'flex',
                    gap: 14,
                    padding: '14px 22px',
                    borderBottom: '1px solid var(--line)',
                    alignItems: 'flex-start',
                  }}
                >
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: bg,
                      color: fg,
                      flex: 'none',
                    }}
                    aria-hidden
                  >
                    <Icon size={17} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ lineHeight: 1.5 }}>
                      <b>{entry.actor?.name ?? t('audit.system')}</b>{' '}
                      <span style={{ color: 'var(--fg2)' }}>
                        {t(`audit.actions.${entry.action}`)}
                      </span>{' '}
                      {entry.target && <b>{entry.target}</b>}
                    </div>
                    <div className="mono" style={{ color: 'var(--fg3)', marginTop: 3 }}>
                      {entry.action.toUpperCase().replace('.', '_')}
                    </div>
                  </div>
                  <span style={{ fontSize: 12.5, color: 'var(--fg2)', whiteSpace: 'nowrap' }}>
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
              );
            })
          )}
        </div>
        {query.data && query.data.meta.total > 0 && (
          <div
            style={{
              padding: '14px 22px',
              borderTop: '1px solid var(--line)',
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Pagination
              current={page}
              pageSize={pageSize}
              total={query.data.meta.total}
              onChange={onChange}
              showSizeChanger={{ showSearch: false }}
              pageSizeOptions={sizes}
            />
          </div>
        )}
      </Card>
    </>
  );
}
