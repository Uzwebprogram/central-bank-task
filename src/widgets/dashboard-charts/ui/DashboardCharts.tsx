import { hasAnyRole, type RoleCode } from '@/shared/contracts';
import type { TrendParams } from '@/shared/lib';
import styles from './dashboard-charts.module.css';
import { PaymentStatusCard } from './PaymentStatusCard';
import { PaymentsTrendCard } from './PaymentsTrendCard';
import { RecentPaymentsCard } from './RecentPaymentsCard';
import { RevenueCard } from './RevenueCard';
import { TopEndpointsCard } from './TopEndpointsCard';
import { TrafficCard } from './TrafficCard';
import { UsersByRoleCard } from './UsersByRoleCard';

export function DashboardCharts({
  roles,
  params,
}: {
  roles: readonly RoleCode[];
  params: TrendParams;
}) {
  const isAdmin = roles.includes('ADMIN');
  const canPayments = hasAnyRole(roles, ['PAYMENT']);
  const canReports = hasAnyRole(roles, ['REPORTS']);

  return (
    <>
      <div className={styles.grid}>
        {canPayments && (
          <>
            <PaymentsTrendCard className={styles.span8} params={params} />
            <PaymentStatusCard className={styles.span4} params={params} />
          </>
        )}
        {canReports && (
          <RevenueCard className={isAdmin ? styles.span8 : styles.span12} params={params} />
        )}
        {isAdmin && (
          <>
            <UsersByRoleCard className={styles.span4} />
            <TrafficCard className={styles.span8} />
            <TopEndpointsCard className={styles.span4} />
          </>
        )}
      </div>
      {canPayments && <RecentPaymentsCard className={styles.recent} />}
    </>
  );
}
