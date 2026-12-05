import { hasAnyRole, type RoleCode } from '@/shared/contracts';
import styles from './dashboard-charts.module.css';
import { PaymentStatusCard } from './PaymentStatusCard';
import { PaymentsTrendCard } from './PaymentsTrendCard';
import { RecentPaymentsCard } from './RecentPaymentsCard';
import { RevenueCard } from './RevenueCard';
import { TopEndpointsCard } from './TopEndpointsCard';
import { TrafficCard } from './TrafficCard';
import { UsersByRoleCard } from './UsersByRoleCard';

/**
 * Every card asks only for data the user's roles allow, so nobody sees an empty card or a 403.
 * ADMIN passes every role check (same rule as the API).
 */
export function DashboardCharts({ roles }: { roles: readonly RoleCode[] }) {
  const isAdmin = roles.includes('ADMIN');
  const canPayments = hasAnyRole(roles, ['PAYMENT']);
  const canReports = hasAnyRole(roles, ['REPORTS']);

  return (
    <div className={styles.grid}>
      {canPayments && (
        <>
          <PaymentsTrendCard className={styles.span8} />
          <PaymentStatusCard className={styles.span4} />
        </>
      )}
      {canReports && <RevenueCard className={isAdmin ? styles.span8 : styles.span12} />}
      {isAdmin && (
        <>
          <UsersByRoleCard className={styles.span4} />
          <TrafficCard className={styles.span8} />
          <TopEndpointsCard className={styles.span4} />
        </>
      )}
      {canPayments && <RecentPaymentsCard className={styles.span12} />}
    </div>
  );
}
