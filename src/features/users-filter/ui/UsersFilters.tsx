import { Input, Segmented, Select } from 'antd';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { UserStatusFilter } from '@/entities/user';
import { ROLE_CODES, type RoleCode } from '@/shared/contracts';
import { useDebounce } from '@/shared/lib';
import type { UserFilters } from '../model/use-user-list-params';
import styles from './users-filters.module.css';

interface UsersFiltersProps {
  filters: UserFilters;
  onChange: (patch: Partial<UserFilters>) => void;
}

export function UsersFilters({ filters, onChange }: UsersFiltersProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState(filters.search);
  const debounced = useDebounce(search, 350);

  const latest = useRef({ search: filters.search, onChange });
  useEffect(() => {
    latest.current = { search: filters.search, onChange };
  });

  useEffect(() => {
    if (debounced !== latest.current.search) latest.current.onChange({ search: debounced });
  }, [debounced]);

  const [syncedSearch, setSyncedSearch] = useState(filters.search);
  if (syncedSearch !== filters.search) {
    setSyncedSearch(filters.search);
    setSearch(filters.search);
  }

  return (
    <div className={styles.bar}>
      <Input
        className={styles.search}
        size="large"
        allowClear
        prefix={<Search size={16} aria-hidden style={{ color: 'var(--fg3)' }} />}
        placeholder={t('users.searchPlaceholder')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label={t('users.searchPlaceholder')}
      />
      <Select<RoleCode | 'all'>
        size="large"
        style={{ width: 180 }}
        value={filters.role ?? 'all'}
        onChange={(value) => onChange({ role: value === 'all' ? undefined : value })}
        options={[
          { value: 'all', label: t('users.allRoles') },
          ...ROLE_CODES.map((code) => ({ value: code, label: code })),
        ]}
        aria-label={t('users.colRoles')}
      />
      <Segmented<UserStatusFilter>
        size="large"
        value={filters.status}
        onChange={(status) => onChange({ status })}
        options={[
          { value: 'all', label: t('users.statusAll') },
          { value: 'active', label: t('users.statusActive') },
          { value: 'blocked', label: t('users.statusBlocked') },
        ]}
      />
    </div>
  );
}
