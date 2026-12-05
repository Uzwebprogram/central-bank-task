import { Button } from 'antd';
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  LineChart,
  Lock,
  Plus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { RoleTag } from '@/entities/role';
import { useSession } from '@/entities/session';
import { useUserStats } from '@/entities/user';
import { paths } from '@/shared/config';
import { hasAnyRole, type RoleCode } from '@/shared/contracts';
import { formatRelative } from '@/shared/lib';
import { Card, KpiCard, Pill } from '@/shared/ui';
import styles from './dashboard.module.css';

const SECTIONS: {
  key: 'users' | 'payments' | 'reports' | 'audit' | 'apiLogs';
  to: string;
  icon: LucideIcon;
  role: RoleCode;
}[] = [
  { key: 'users', to: paths.users, icon: Users, role: 'ADMIN' },
  { key: 'payments', to: paths.payments, icon: CreditCard, role: 'PAYMENT' },
  { key: 'reports', to: paths.reports, icon: LineChart, role: 'REPORTS' },
  { key: 'audit', to: paths.audit, icon: ClipboardList, role: 'ADMIN' },
  { key: 'apiLogs', to: paths.apiLogs, icon: Activity, role: 'ADMIN' },
];

export function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useSession();
  const roles = user?.roles ?? [];
  const isAdmin = roles.includes('ADMIN');
  const stats = useUserStats(isAdmin);
  const openCount = SECTIONS.filter((s) => hasAnyRole(roles, [s.role])).length + 2;

  if (!user) return null;

  return (
    <>
      <section className={styles.hero}>
        <div>
          <h1>{t('dashboard.welcome', { name: user.firstName })}</h1>
          <p>
            {user.lastLoginAt &&
              `${t('dashboard.lastLogin', { when: formatRelative(user.lastLoginAt) })} · `}
            {t('dashboard.sectionsOpen', { count: openCount })}
          </p>
          <div className={styles.chips}>
            {roles.map((code) => (
              <span key={code} className={styles.chip}>
                {code} · {t(`roles.${code}.name`)}
              </span>
            ))}
          </div>
        </div>
        {isAdmin && (
          <Button
            size="large"
            icon={<Plus size={16} aria-hidden />}
            onClick={() => navigate(paths.userCreate)}
            style={{ color: 'var(--pt)', fontWeight: 600 }}
          >
            {t('dashboard.addUser')}
          </Button>
        )}
      </section>

      {isAdmin && (
        <div className={styles.grid4}>
          <KpiCard
            label={t('dashboard.totalUsers')}
            value={stats.data?.total ?? 0}
            hint={t('dashboard.totalUsersHint')}
            icon={Users}
            loading={stats.isLoading}
          />
          <KpiCard
            label={t('dashboard.activeUsers')}
            value={stats.data?.active ?? 0}
            hint={t('dashboard.blockedCount', { count: stats.data?.blocked ?? 0 })}
            icon={CheckCircle2}
            tone="ok"
            loading={stats.isLoading}
          />
          <KpiCard
            label={t('dashboard.paymentRole')}
            value={stats.data?.byRole.PAYMENT ?? 0}
            hint={t('dashboard.paymentRoleHint')}
            icon={CreditCard}
            tone="ok"
            loading={stats.isLoading}
          />
          <KpiCard
            label={t('dashboard.reportsRole')}
            value={stats.data?.byRole.REPORTS ?? 0}
            hint={t('dashboard.reportsRoleHint')}
            icon={LineChart}
            tone="violet"
            loading={stats.isLoading}
          />
        </div>
      )}

      <div>
        <h2 className={styles.sectionTitle}>{t('dashboard.sectionsTitle')}</h2>
        <p className={styles.sectionHint}>{t('dashboard.sectionsHint')}</p>
      </div>
      <div className={styles.grid4}>
        {SECTIONS.map(({ key, to, icon: Icon, role }) => {
          const allowed = hasAnyRole(roles, [role]);
          return (
            <Card
              key={key}
              className={`${styles.tile} ${allowed ? '' : styles.tileLocked}`}
              role="link"
              tabIndex={0}
              onClick={() => navigate(to)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(to)}
            >
              <div className={styles.tileTop}>
                <span className={styles.tileIcon} aria-hidden>
                  {allowed ? <Icon size={20} /> : <Lock size={20} />}
                </span>
                <Pill tone={allowed ? 'ok' : 'no'}>
                  {allowed ? t('dashboard.open') : t('dashboard.closed')}
                </Pill>
              </div>
              <div>
                <div className={styles.tileName}>{t(`nav.${key}`)}</div>
                <div className={styles.tileText}>{t(`dashboard.sections.${key}`)}</div>
              </div>
              <div>
                <RoleTag code={role} />
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
