import { Button, Table, Tooltip, type TableProps } from 'antd';
import { AlertTriangle, Pencil, Search, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DeleteUserButton } from '@/features/user-delete';
import { UserStatusSwitch } from '@/features/user-status';
import { useUserListParams, UsersFilters } from '@/features/users-filter';
import { RoleTag } from '@/entities/role';
import { useSession } from '@/entities/session';
import { UserAvatar, useUsers, type User, type UserSortField } from '@/entities/user';
import { paths } from '@/shared/config';
import { formatRelative, pageSizeOptions, useFitRows } from '@/shared/lib';
import { Card, Pill, StateBlock } from '@/shared/ui';

const SORTABLE: Partial<Record<string, UserSortField>> = {
  user: 'name',
  lastLoginAt: 'lastLoginAt',
};

export function UsersTable({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user: me } = useSession();
  const [fitRows, fit] = useFitRows({
    body: '.ant-table-body',
    row: '.ant-table-row',
    rowHeight: 64,
    chrome: 420,
  });
  const { filters, apiParams, update, reset, hasFilters } = useUserListParams(fit);
  const query = useUsers(apiParams);
  const items = query.data?.items ?? [];
  const meta = query.data?.meta;

  const sortOrder = (field: UserSortField) =>
    filters.sortBy === field ? (filters.order === 'asc' ? 'ascend' : 'descend') : null;

  const columns: TableProps<User>['columns'] = [
    {
      key: 'user',
      title: t('users.colUser'),
      sorter: true,
      sortOrder: sortOrder('name'),
      render: (_, user) => (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 0 }}>
          <UserAvatar firstName={user.firstName} lastName={user.lastName} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, display: 'flex', gap: 6, alignItems: 'center' }}>
              {user.firstName} {user.lastName}
              {user.id === me?.id && <Pill tone="inf">{t('common.you')}</Pill>}
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: 'var(--fg3)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'roles',
      title: t('users.colRoles'),
      responsive: ['md'],
      render: (_, user) => (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {user.roles.map((r) => (
            <RoleTag key={r.code} code={r.code} />
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      title: t('users.colStatus'),
      render: (_, user) => <UserStatusSwitch user={user} />,
    },
    {
      key: 'lastLoginAt',
      title: t('users.colLastLogin'),
      sorter: true,
      sortOrder: sortOrder('lastLoginAt'),
      responsive: ['lg'],
      render: (_, user) => (
        <span style={{ fontSize: 12.5, color: 'var(--fg2)' }}>
          {formatRelative(user.lastLoginAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      title: t('users.colActions'),
      align: 'right',
      width: 110,
      render: (_, user) => (
        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
          <Tooltip title={t('common.edit')}>
            <Button
              type="text"
              shape="circle"
              icon={<Pencil size={17} aria-hidden />}
              aria-label={`${t('common.edit')}: ${user.firstName} ${user.lastName}`}
              onClick={() => navigate(paths.userEdit(user.id))}
            />
          </Tooltip>
          <DeleteUserButton user={user} />
        </div>
      ),
    },
  ];

  const handleChange: TableProps<User>['onChange'] = (pagination, _filters, sorter, extra) => {
    if (extra.action === 'paginate') {
      if (pagination.pageSize && pagination.pageSize !== filters.pageSize) {
        update({ pageSize: pagination.pageSize });
        return;
      }
      if (pagination.current && pagination.current !== filters.page) {
        update({ page: pagination.current });
      }
      return;
    }
    if (extra.action !== 'sort') return;
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    const field = s?.columnKey ? SORTABLE[String(s.columnKey)] : undefined;
    if (field && s?.order) {
      update({ sortBy: field, order: s.order === 'ascend' ? 'asc' : 'desc' });
    } else {
      update({ sortBy: 'createdAt', order: 'desc' });
    }
  };

  let empty: React.ReactNode = null;
  if (query.isError) {
    empty = (
      <StateBlock
        tone="danger"
        icon={AlertTriangle}
        title={t('users.errorTitle')}
        text={t('users.errorText')}
        action={
          <Button type="primary" onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        }
      />
    );
  } else if (hasFilters) {
    empty = (
      <StateBlock
        tone="muted"
        icon={Search}
        title={
          filters.search.trim()
            ? t('users.notFoundSearch', { query: filters.search.trim() })
            : t('users.notFoundFilters')
        }
        action={<Button onClick={reset}>{t('users.clearFilters')}</Button>}
      />
    );
  } else {
    empty = (
      <StateBlock
        icon={UserPlus}
        title={t('users.emptyTitle')}
        text={t('users.emptyText')}
        action={
          <Button type="primary" onClick={onCreate}>
            {t('dashboard.addUser')}
          </Button>
        }
      />
    );
  }

  return (
    <Card flush fill>
      <UsersFilters filters={filters} onChange={update} />
      <Table<User>
        rowKey="id"
        columns={columns}
        dataSource={query.isError ? [] : items}
        loading={query.isLoading || (query.isFetching && query.isPlaceholderData)}
        onChange={handleChange}
        locale={{ emptyText: query.isLoading ? ' ' : empty }}
        ref={fitRows}
        className="table-fill"
        scroll={{ x: 640, y: 'none' }}
        pagination={
          meta && meta.total > 0
            ? {
                current: meta.page,
                pageSize: meta.limit,
                total: meta.total,
                showSizeChanger: { showSearch: false },
                pageSizeOptions: pageSizeOptions(fit, meta.limit),
                showTotal: (total, [from, to]) => t('common.shownOf', { from, to, total }),
                style: { padding: '0 18px' },
              }
            : false
        }
      />
    </Card>
  );
}
