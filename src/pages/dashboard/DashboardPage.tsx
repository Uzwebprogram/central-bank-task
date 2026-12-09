import { CheckCircle2, CreditCard, LineChart, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { DashboardCharts } from '@/widgets/dashboard-charts';
import { PeriodFilter, usePeriodFilter } from '@/features/period-filter';
import { useSession } from '@/entities/session';
import { useUserStats } from '@/entities/user';
import { KpiCard, PageHeader } from '@/shared/ui';
import styles from './dashboard.module.css';

export function DashboardPage() {
  const { t } = useTranslation();
  const { user } = useSession();
  const roles = user?.roles ?? [];
  const isAdmin = roles.includes('ADMIN');
  const stats = useUserStats(isAdmin);
  const filter = usePeriodFilter('week');

  if (!user) return null;

  return (
    <>
      <PageHeader
        title={t('dashboard.welcome', { name: user.firstName })}
        actions={<PeriodFilter filter={filter} />}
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

      <DashboardCharts roles={roles} params={filter.params} />
    </>
  );
}
