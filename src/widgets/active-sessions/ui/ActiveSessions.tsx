import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, Skeleton } from 'antd';
import { Laptop, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { sessionApi, type ActiveSession } from '@/entities/session';
import { errorMessage } from '@/shared/api';
import { formatRelative } from '@/shared/lib';
import { Card, Pill } from '@/shared/ui';

function describeAgent(ua: string | null): { label: string | null; mobile: boolean } {
  if (!ua) return { label: null, mobile: false };
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /iPhone|iPad/.test(ua)
      ? 'iOS'
      : /Android/.test(ua)
        ? 'Android'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return { label: os ? `${browser} · ${os}` : browser, mobile: /Mobile|iPhone|Android/.test(ua) };
}

export function ActiveSessions() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const client = useQueryClient();
  const sessions = useQuery({ queryKey: ['sessions'], queryFn: sessionApi.listActive });
  const revoke = useMutation({
    mutationFn: sessionApi.revokeOthers,
    onSuccess: ({ data }) => {
      message.success(t('settings.sessionsEnded', { count: data.revoked }));
      return client.invalidateQueries({ queryKey: ['sessions'] });
    },
    onError: (error) => message.error(errorMessage(error)),
  });
  const others = (sessions.data ?? []).filter((s) => !s.current).length;

  return (
    <Card style={{ padding: '22px 24px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 600 }}>{t('settings.sessions')}</span>
        <Button
          type="link"
          danger
          disabled={!others || revoke.isPending}
          loading={revoke.isPending}
          onClick={() => revoke.mutate()}
          style={{ padding: 0 }}
        >
          {t('settings.endOthers')}
        </Button>
      </div>
      {sessions.isLoading ? (
        <Skeleton active avatar paragraph={{ rows: 2 }} />
      ) : (
        (sessions.data ?? []).map((session: ActiveSession) => {
          const { label, mobile } = describeAgent(session.userAgent);
          const Icon = mobile ? Smartphone : Laptop;
          return (
            <div
              key={session.id}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                padding: '10px 0',
                borderTop: '1px solid var(--line)',
              }}
            >
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'var(--p50)',
                  color: 'var(--pt)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 'none',
                }}
                aria-hidden
              >
                <Icon size={17} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {label ?? t('settings.unknownDevice')}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--fg2)' }}>
                  {[session.ip, formatRelative(session.lastSeenAt)].filter(Boolean).join(' · ')}
                </div>
              </div>
              <Pill tone={session.current ? 'ok' : 'inf'}>
                {session.current ? t('settings.currentSession') : t('settings.activeSession')}
              </Pill>
            </div>
          );
        })
      )}
    </Card>
  );
}
