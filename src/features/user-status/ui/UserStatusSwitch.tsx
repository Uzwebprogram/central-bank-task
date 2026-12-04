import { App, Switch, Tooltip } from 'antd';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/entities/session';
import { useSetUserStatus, UserStatusPill, type User } from '@/entities/user';
import { errorMessage } from '@/shared/api';

export function UserStatusSwitch({ user }: { user: User }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { user: me } = useSession();
  const mutation = useSetUserStatus();
  const isSelf = me?.id === user.id;
  const locked = isSelf || user.isSystem;
  const name = `${user.firstName} ${user.lastName}`;

  const toggle = (isActive: boolean) => {
    mutation.mutate(
      { id: user.id, isActive },
      {
        onSuccess: () =>
          message.success(t(isActive ? 'users.activated' : 'users.blocked', { name })),
        onError: (error) => message.error(errorMessage(error)),
      },
    );
  };

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <Tooltip title={locked ? t('users.cannotBlockSelf') : t('users.toggleTitle')}>
        <Switch
          size="small"
          checked={user.isActive}
          disabled={locked || mutation.isPending}
          loading={mutation.isPending}
          onChange={toggle}
          aria-label={`${t('users.toggleTitle')}: ${name}`}
        />
      </Tooltip>
      <UserStatusPill active={user.isActive} />
    </span>
  );
}
