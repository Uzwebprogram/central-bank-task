import { Table, type TableProps } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  PaymentStatusPill,
  usePayments,
  type Payment,
  type PaymentStatus,
} from '@/entities/payment';
import { paths } from '@/shared/config';
import { formatDateTime, formatMoney } from '@/shared/lib';
import { Card } from '@/shared/ui';
import styles from './dashboard-charts.module.css';

/** The latest payments; the table scrolls inside the card instead of stretching the page. */
export function RecentPaymentsCard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const query = usePayments({ page: 1, limit: 15 });

  const columns: TableProps<Payment>['columns'] = [
    {
      key: 'reference',
      title: t('payments.colRef'),
      dataIndex: 'reference',
      render: (v: string) => <span className="mono">{v}</span>,
    },
    {
      key: 'payer',
      title: t('payments.colPayer'),
      dataIndex: 'payerName',
      render: (v: string) => <b style={{ fontWeight: 600 }}>{v}</b>,
    },
    {
      key: 'amount',
      title: t('payments.colAmount'),
      dataIndex: 'amount',
      align: 'right',
      render: (v: number) => (
        <span className="num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
          {formatMoney(v)}
        </span>
      ),
    },
    {
      key: 'method',
      title: t('payments.colMethod'),
      dataIndex: 'method',
      responsive: ['md'],
      render: (v: Payment['method']) => (
        <span style={{ color: 'var(--fg2)' }}>{t(`payments.methods.${v}`)}</span>
      ),
    },
    {
      key: 'status',
      title: t('payments.colStatus'),
      dataIndex: 'status',
      render: (v: PaymentStatus) => <PaymentStatusPill status={v} />,
    },
    {
      key: 'date',
      title: t('payments.colDate'),
      dataIndex: 'createdAt',
      responsive: ['sm'],
      render: (v: string) => (
        <span style={{ fontSize: 12.5, color: 'var(--fg2)', whiteSpace: 'nowrap' }}>
          {formatDateTime(v)}
        </span>
      ),
    },
  ];

  return (
    <Card flush className={`${styles.tableCard} ${className ?? ''}`}>
      <div className={styles.tableHead}>
        <div>
          <div className={styles.title}>{t('dashboard.recentPayments')}</div>
          <div className={styles.hint}>{t('dashboard.recentPaymentsHint')}</div>
        </div>
        <button type="button" className={styles.link} onClick={() => navigate(paths.payments)}>
          {t('dashboard.viewAll')}
        </button>
      </div>
      <Table<Payment>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={query.data?.items ?? []}
        loading={query.isLoading}
        locale={{ emptyText: query.isError ? t('dashboard.loadError') : t('payments.empty') }}
        pagination={false}
        scroll={{ x: 720, y: 320 }}
      />
    </Card>
  );
}
