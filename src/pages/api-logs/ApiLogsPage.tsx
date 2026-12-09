import { DatePicker, Input, Segmented, Select, Table, type TableProps } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useApiLogs,
  type ApiLogEntry,
  type ApiLogMethod,
  type ApiLogStatus,
} from '@/entities/api-log';
import { formatDateTime, useDebounce, usePagination, useFitRows } from '@/shared/lib';
import { Card, PageHeader, Pill, type PillTone } from '@/shared/ui';
import styles from './api-logs.module.css';

const METHODS: ApiLogMethod[] = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'];

const METHOD_COLORS: Record<ApiLogMethod, [string, string]> = {
  GET: ['var(--p50)', 'var(--pt)'],
  POST: ['var(--ok-bg)', 'var(--ok-fg)'],
  PATCH: ['var(--wt-bg)', 'var(--wt-fg)'],
  PUT: ['var(--wt-bg)', 'var(--wt-fg)'],
  DELETE: ['var(--no-bg)', 'var(--no-fg)'],
};

function statusTone(code: number): PillTone {
  if (code >= 500) return 'no';
  if (code >= 400) return 'wt';
  return 'ok';
}

function isEmpty(value: unknown) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  );
}

export function ApiLogsPage() {
  const { t } = useTranslation();
  const [fitRows, fit] = useFitRows({
    body: '.ant-table-body',
    row: '.ant-table-row',
    rowHeight: 48,
  });
  const { page, pageSize, sizes, onChange, reset } = usePagination(fit);
  const [writesOnly, setWritesOnly] = useState(false);
  const [method, setMethod] = useState<ApiLogMethod | undefined>();
  const [status, setStatus] = useState<ApiLogStatus | undefined>();
  const [range, setRange] = useState<[string, string] | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 350);

  const list = useApiLogs({
    page,
    limit: pageSize,
    writesOnly,
    method,
    status,
    search: debouncedSearch || undefined,
    from: range?.[0],
    to: range?.[1],
  });

  const columns: TableProps<ApiLogEntry>['columns'] = [
    {
      key: 'time',
      title: t('apiLogs.colTime'),
      dataIndex: 'createdAt',
      width: 150,
      render: (v: string) => (
        <span style={{ fontSize: 12.5, color: 'var(--fg2)', whiteSpace: 'nowrap' }}>
          {formatDateTime(v)}
        </span>
      ),
    },
    {
      key: 'user',
      title: t('apiLogs.colUser'),
      render: (_, row) =>
        row.user ? (
          <div style={{ lineHeight: 1.35 }}>
            <b style={{ fontWeight: 600 }}>{row.user.name}</b>
            <div style={{ fontSize: 12, color: 'var(--fg3)' }}>{row.user.email}</div>
          </div>
        ) : (
          <span style={{ color: 'var(--fg3)' }}>{t('apiLogs.anonymous')}</span>
        ),
    },
    {
      key: 'endpoint',
      title: t('apiLogs.colEndpoint'),
      render: (_, row) => {
        const [bg, fg] = METHOD_COLORS[row.method] ?? METHOD_COLORS.GET;
        return (
          <span style={{ whiteSpace: 'nowrap' }}>
            <span className={styles.method} style={{ background: bg, color: fg }}>
              {row.method}
            </span>
            <span className="mono">{row.path}</span>
          </span>
        );
      },
    },
    {
      key: 'status',
      title: t('apiLogs.colStatus'),
      dataIndex: 'statusCode',
      width: 90,
      render: (v: number) => <Pill tone={statusTone(v)}>{v}</Pill>,
    },
    {
      key: 'ip',
      title: t('apiLogs.colIp'),
      dataIndex: 'ip',
      responsive: ['md'],
      render: (v: string | null) => <span className="mono">{v ?? '—'}</span>,
    },
    {
      key: 'duration',
      title: t('apiLogs.colDuration'),
      dataIndex: 'durationMs',
      align: 'right',
      responsive: ['lg'],
      render: (v: number) => (
        <span className="num" style={{ color: 'var(--fg2)' }}>
          {t('apiLogs.ms', { count: v })}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={t('apiLogs.title')} />
      <Card flush fill>
        <div className={styles.bar}>
          <Segmented<'all' | 'writes'>
            size="large"
            value={writesOnly ? 'writes' : 'all'}
            onChange={(v) => {
              setWritesOnly(v === 'writes');
              reset();
            }}
            options={[
              { value: 'all', label: t('apiLogs.allRequests') },
              { value: 'writes', label: t('apiLogs.writesOnly') },
            ]}
          />
          <Select<ApiLogMethod | 'all'>
            size="large"
            style={{ width: 180 }}
            value={method ?? 'all'}
            aria-label={t('apiLogs.method')}
            onChange={(v) => {
              setMethod(v === 'all' ? undefined : v);
              reset();
            }}
            options={[
              { value: 'all', label: t('apiLogs.allMethods') },
              ...METHODS.map((m) => ({ value: m, label: m })),
            ]}
          />
          <Select<ApiLogStatus | 'all'>
            size="large"
            style={{ width: 170 }}
            value={status ?? 'all'}
            aria-label={t('apiLogs.colStatus')}
            onChange={(v) => {
              setStatus(v === 'all' ? undefined : v);
              reset();
            }}
            options={[
              { value: 'all', label: t('apiLogs.allStatuses') },
              { value: '2xx', label: t('apiLogs.statuses.2xx') },
              { value: '4xx', label: t('apiLogs.statuses.4xx') },
              { value: '5xx', label: t('apiLogs.statuses.5xx') },
            ]}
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
            placeholder={t('apiLogs.searchPlaceholder')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              reset();
            }}
          />
        </div>
        <Table<ApiLogEntry>
          rowKey="id"
          columns={columns}
          dataSource={list.data?.items ?? []}
          loading={list.isLoading || (list.isFetching && list.isPlaceholderData)}
          locale={{ emptyText: t('apiLogs.empty') }}
          ref={fitRows}
          className="table-fill"
          scroll={{ x: 820, y: 'none' }}
          expandable={{ expandedRowRender: (row) => <LogDetails entry={row} /> }}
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

function LogDetails({ entry }: { entry: ApiLogEntry }) {
  const { t } = useTranslation();
  return (
    <div className={styles.details}>
      <div>
        <div className={styles.label}>{t('apiLogs.body')}</div>
        {isEmpty(entry.body) ? (
          <span style={{ color: 'var(--fg3)' }}>{t('apiLogs.noBody')}</span>
        ) : (
          <pre className={styles.json}>{JSON.stringify(entry.body, null, 2)}</pre>
        )}
        {!isEmpty(entry.query) && (
          <>
            <div className={styles.label} style={{ marginTop: 10 }}>
              {t('apiLogs.query')}
            </div>
            <pre className={styles.json}>{JSON.stringify(entry.query, null, 2)}</pre>
          </>
        )}
      </div>
      <div>
        <div className={styles.label}>{t('apiLogs.userAgent')}</div>
        <div style={{ marginBottom: 10, wordBreak: 'break-word' }}>{entry.userAgent ?? '—'}</div>
        <div className={styles.label}>{t('apiLogs.colIp')}</div>
        <div className="mono" style={{ marginBottom: 10 }}>
          {entry.ip ?? '—'}
        </div>
        <div className={styles.label}>{t('apiLogs.requestId')}</div>
        <div className="mono">{entry.requestId ?? '—'}</div>
      </div>
    </div>
  );
}
