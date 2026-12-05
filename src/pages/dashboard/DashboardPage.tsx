import { Button } from 'antd';
import { CheckCircle2, CreditCard, LineChart, Plus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DashboardCharts } from '@/widgets/dashboard-charts';
import { useSession } from '@/entities/session';
import { useUserStats } from '@/entities/user';
import { paths } from '@/shared/config';
import { formatRelative } from '@/shared/lib';
import { KpiCard, PageHeader } from '@/shared/ui';
import styles from './dashboard.module.css';

export function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useSession();
  const roles = user?.roles ?? [];
  const isAdmin = roles.includes('ADMIN');
  const stats = useUserStats(isAdmin);

  if (!user) return null;

  return (
    <>
      <PageHeader
        title={t('dashboard.welcome', { name: user.firstName })}
        subtitle={
          user.lastLoginAt
            ? t('dashboard.lastLogin', { when: formatRelative(user.lastLoginAt) })
            : t('dashboard.subtitle')
        }
        actions={
          isAdmin && (
            <Button
              type="primary"
              size="large"
              icon={<Plus size={16} aria-hidden />}
              onClick={() => navigate(paths.userCreate)}
            >
              {t('dashboard.addUser')}
            </Button>
          )
        }
      />

      {isAdmin && (
        <div className={styles.kpis}>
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

      <DashboardCharts roles={roles} />
    </>
  );
}
