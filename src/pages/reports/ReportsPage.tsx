import { Segmented, Select, Table, type TableProps } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ReportCharts } from '@/widgets/report-charts';
import {
  REPORT_TYPES,
  useReports,
  useReportSummary,
  type Report,
  type ReportType,
} from '@/entities/report';
import { formatDate, formatMillions, usePagination, useFitRows } from '@/shared/lib';
import { Card, PageHeader, Pill } from '@/shared/ui';

export function ReportsPage() {
  const { t } = useTranslation();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [type, setType] = useState<ReportType | undefined>();
  const [fitRows, fit] = useFitRows({
    body: '.ant-table-body',
    row: '.ant-table-row',
    rowHeight: 48,
  });
  const { page, pageSize, sizes, onChange, reset } = usePagination(fit);
  const summary = useReportSummary(year);
  const list = useReports({ page, limit: pageSize, type, year });
  const years = summary.data?.availableYears ?? [year];

  const columns: TableProps<Report>['columns'] = [
    {
      key: 'title',
      title: t('reports.colName'),
      dataIndex: 'title',
      render: (v: string) => <b style={{ fontWeight: 600 }}>{v}</b>,
    },
    {
      key: 'type',
      title: t('reports.colType'),
      dataIndex: 'type',
      render: (v: ReportType) => <Pill tone="inf">{t(`reports.types.${v}`)}</Pill>,
    },
    {
      key: 'period',
      title: t('reports.colPeriod'),
      responsive: ['md'],
      render: (_, r) => (
        <span style={{ fontSize: 12.5, color: 'var(--fg2)', whiteSpace: 'nowrap' }}>
          {formatDate(r.periodFrom)} — {formatDate(r.periodTo)}
        </span>
      ),
    },
    {
      key: 'total',
      title: t('reports.colTotal'),
      align: 'right',
      render: (_, r) => (
        <span className="num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
          {r.unit === 'UZS' ? formatMillions(r.total) : t('common.pcs', { count: r.total })}
        </span>
      ),
    },
    {
      key: 'created',
      title: t('reports.colCreated'),
      dataIndex: 'createdAt',
      responsive: ['sm'],
      render: (v: string) => (
        <span style={{ fontSize: 12.5, color: 'var(--fg2)' }}>{formatDate(v)}</span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t('reports.title')}
        actions={
          <Segmented<number>
            size="large"
            value={year}
            onChange={(v) => {
              setYear(v);
              reset();
            }}
            options={[...years].sort((a, b) => b - a).map((y) => ({ value: y, label: String(y) }))}
          />
        }
      />
      <ReportCharts
        summary={summary.data}
        loading={summary.isLoading}
        currentMonth={year === now.getFullYear() ? now.getMonth() + 1 : undefined}
      />
      <Card flush fill>
        <div
          style={{
            padding: '16px 18px',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <b style={{ fontSize: 15 }}>{t('reports.listTitle')}</b>
            {list.data && (
              <span style={{ fontSize: 12.5, color: 'var(--fg2)', marginLeft: 10 }}>
                {t('reports.count', { count: list.data.meta.total })}
              </span>
            )}
          </div>
          <Select<ReportType | 'all'>
            style={{ width: 180 }}
            value={type ?? 'all'}
            onChange={(v) => {
              setType(v === 'all' ? undefined : v);
              reset();
            }}
            options={[
              { value: 'all', label: t('reports.allTypes') },
              ...REPORT_TYPES.map((v) => ({ value: v, label: t(`reports.types.${v}`) })),
            ]}
            aria-label={t('reports.colType')}
          />
        </div>
        <Table<Report>
          rowKey="id"
          columns={columns}
          dataSource={list.data?.items ?? []}
          loading={list.isLoading || (list.isFetching && list.isPlaceholderData)}
          locale={{ emptyText: t('reports.empty') }}
          ref={fitRows}
          className="table-fill"
          scroll={{ x: 640, y: 'none' }}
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
