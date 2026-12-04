import { App, Button } from 'antd';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { UsersTable } from '@/widgets/users-table';
import { usersApi, useUserStats } from '@/entities/user';
import { errorMessage } from '@/shared/api';
import { paths } from '@/shared/config';
import { downloadCsv, formatDateTime } from '@/shared/lib';
import { PageHeader } from '@/shared/ui';

export function UsersPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const stats = useUserStats();
  const [exporting, setExporting] = useState(false);

  const exportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const { items } = await usersApi.list({ page: 1, limit: 100 });
      downloadCsv(
        `users-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          t('userForm.firstName'),
          t('userForm.lastName'),
          t('userForm.email'),
          t('users.colRoles'),
          t('users.colStatus'),
          t('users.colLastLogin'),
        ],
        items.map((u) => [
          u.firstName,
          u.lastName,
          u.email,
          u.roles.map((r) => r.code).join(' '),
          u.isActive ? t('users.statusActive') : t('users.statusBlocked'),
          u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '',
        ]),
      );
      message.success(t('users.csvReady'));
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title={t('users.title')}
        subtitle={t('users.subtitle', { count: stats.data?.total ?? 0 })}
        actions={
          <>
            <Button
              size="large"
              icon={<Download size={15} aria-hidden />}
              loading={exporting}
              onClick={() => void exportCsv()}
            >
              {t('common.exportCsv')}
            </Button>
            <Button
              size="large"
              type="primary"
              icon={<Plus size={16} aria-hidden />}
              onClick={() => navigate(paths.userCreate)}
            >
              {t('dashboard.addUser')}
            </Button>
          </>
        }
      />
      <UsersTable onCreate={() => navigate(paths.userCreate)} />
    </>
  );
}
