import { DatePicker, Input, Segmented, Select, Table, type TableProps } from 'antd';
import { CheckCircle2, Clock3, Coins, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PAYMENT_METHODS,
  PaymentStatusPill,
  usePayments,
  usePaymentSummary,
  type Payment,
  type PaymentMethod,
  type PaymentStatus,
} from '@/entities/payment';
import {
  formatDate,
  formatMillions,
  formatMoney,
  percent,
  useDebounce,
  usePagination,
  useFitRows,
} from '@/shared/lib';
import { Card, KpiCard, PageHeader } from '@/shared/ui';
import styles from './payments.module.css';

export function PaymentsPage() {
  const { t } = useTranslation();
  const [fitRows, fit] = useFitRows({
    body: '.ant-table-body',
    row: '.ant-table-row',
    rowHeight: 48,
  });
  const { page, pageSize, sizes, onChange, reset } = usePagination(fit);
  const [status, setStatus] = useState<PaymentStatus | 'all'>('all');
  const [method, setMethod] = useState<PaymentMethod | undefined>();
  const [search, setSearch] = useState('');
  const [range, setRange] = useState<[string, string] | null>(null);
  const debouncedSearch = useDebounce(search.trim(), 350);

  const filters = {
    method,
    search: debouncedSearch || undefined,
    from: range?.[0],
    to: range?.[1],
  };
  const list = usePayments({
    page,
    limit: pageSize,
    status: status === 'all' ? undefined : status,
    ...filters,
  });
  const summary = usePaymentSummary(filters);
  const s = summary.data;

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
      render: (v: PaymentMethod) => (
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
        <span style={{ fontSize: 12.5, color: 'var(--fg2)' }}>{formatDate(v)}</span>
      ),
    },
  ];

  const bucketHint = (key: PaymentStatus) =>
    s
      ? t('payments.shareHint', {
          percent: percent(s.byStatus[key].count, s.total.count),
          amount: formatMillions(s.byStatus[key].amount),
        })
      : '';

  return (
    <>
      <PageHeader title={t('payments.title')} />
      <div className={styles.kpis}>
        <KpiCard
          label={t('payments.total')}
          value={s ? formatMillions(s.total.amount) : '—'}
          hint={s ? t('payments.totalHint', { count: s.total.count }) : ''}
          icon={Coins}
          loading={summary.isLoading}
          compact
        />
        <KpiCard
          label={t('payments.success')}
          value={s?.byStatus.SUCCESS.count ?? 0}
          hint={bucketHint('SUCCESS')}
          icon={CheckCircle2}
          tone="ok"
          loading={summary.isLoading}
          compact
        />
        <KpiCard
          label={t('payments.pending')}
          value={s?.byStatus.PENDING.count ?? 0}
          hint={bucketHint('PENDING')}
          icon={Clock3}
          tone="wt"
          loading={summary.isLoading}
          compact
        />
        <KpiCard
          label={t('payments.cancelled')}
          value={s?.byStatus.CANCELLED.count ?? 0}
          hint={bucketHint('CANCELLED')}
          icon={XCircle}
          tone="no"
          loading={summary.isLoading}
          compact
        />
      </div>
      <Card flush fill>
        <div className={styles.bar}>
          <Segmented<PaymentStatus | 'all'>
            size="large"
            value={status}
            onChange={(v) => {
              setStatus(v);
              reset();
            }}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'SUCCESS', label: t('payments.statuses.SUCCESS') },
              { value: 'PENDING', label: t('payments.statuses.PENDING') },
              { value: 'CANCELLED', label: t('payments.statuses.CANCELLED') },
            ]}
          />
          <Select<PaymentMethod | 'all'>
            size="large"
            style={{ width: 190 }}
            value={method ?? 'all'}
            onChange={(v) => {
              setMethod(v === 'all' ? undefined : v);
              reset();
            }}
            options={[
              { value: 'all', label: t('payments.allMethods') },
              ...PAYMENT_METHODS.map((m) => ({ value: m, label: t(`payments.methods.${m}`) })),
            ]}
            aria-label={t('payments.colMethod')}
          />
          <DatePicker.RangePicker
            size="large"
            format="DD.MM.YYYY"
            onChange={(dates) => {
              setRange(
                dates?.[0] && dates[1]
                  ? [dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]
                  : null,
              );
              reset();
            }}
          />
          <Input
            size="large"
            allowClear
            className={styles.search}
            placeholder={t('payments.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              reset();
            }}
          />
        </div>
        <Table<Payment>
          rowKey="id"
          columns={columns}
          dataSource={list.data?.items ?? []}
          loading={list.isLoading || (list.isFetching && list.isPlaceholderData)}
          locale={{ emptyText: t('payments.empty') }}
          ref={fitRows}
          className="table-fill"
          scroll={{ x: 720, y: 'none' }}
          pagination={
            list.data && list.data.meta.total > 0
              ? {
                  current: page,
                  pageSize,
                  total: list.data.meta.total,
                  showSizeChanger: { showSearch: false },
                  pageSizeOptions: sizes,
                  onChange,
                  showTotal: (total, [from, to]) => t('common.shownOf', { from, to, total }),
                  style: { padding: '0 18px' },
                }
              : false
          }
        />
      </Card>
    </>
  );
}
