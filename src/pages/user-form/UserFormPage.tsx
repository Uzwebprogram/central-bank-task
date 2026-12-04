import { Button, Skeleton } from 'antd';
import { UserX } from 'lucide-react';
import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { UserForm } from '@/features/user-upsert';
import { useSession } from '@/entities/session';
import { useUser } from '@/entities/user';
import { paths } from '@/shared/config';
import { Card, PageHeader, StateBlock } from '@/shared/ui';

/** One page for both create (/users/new) and edit (/users/:id/edit). */
export function UserFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user: me } = useSession();
  const query = useUser(id);
  const [actions, setActions] = useState<ReactNode>(null);
  const renderActions = useCallback((node: ReactNode) => setActions(node), []);
  const goBack = useCallback(() => navigate(paths.users), [navigate]);
  const isEdit = Boolean(id);

  const header = (
    <PageHeader
      back={{ label: t('nav.users'), onClick: goBack }}
      title={isEdit ? t('userForm.editTitle') : t('userForm.createTitle')}
      subtitle={
        isEdit
          ? query.data
            ? t('userForm.editSubtitle', { email: query.data.email })
            : ' '
          : t('userForm.createSubtitle')
      }
      actions={actions}
    />
  );

  if (isEdit && query.isLoading) {
    return (
      <>
        {header}
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      </>
    );
  }

  if (isEdit && (query.isError || !query.data)) {
    return (
      <>
        {header}
        <Card>
          <StateBlock
            tone="muted"
            icon={UserX}
            title={t('userForm.notFound')}
            action={<Button onClick={goBack}>{t('nav.users')}</Button>}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {header}
      <UserForm
        key={query.data?.id ?? 'new'}
        user={query.data}
        isSelf={query.data?.id === me?.id}
        onDone={goBack}
        onCancel={goBack}
        renderActions={renderActions}
      />
    </>
  );
}
