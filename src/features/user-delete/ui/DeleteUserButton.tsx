import { App, Button, Tooltip } from 'antd';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/entities/session';
import { useDeleteUser, type User } from '@/entities/user';
import { errorMessage } from '@/shared/api';

export function DeleteUserButton({ user }: { user: User }) {
  const { t } = useTranslation();
  const { modal, message } = App.useApp();
  const { user: me } = useSession();
  const mutation = useDeleteUser();
  const isSelf = me?.id === user.id;
  const name = `${user.firstName} ${user.lastName}`;
  const reason = isSelf
    ? t('users.cannotDeleteSelf')
    : user.isSystem
      ? t('users.cannotDeleteSystem')
      : t('common.delete');

  const confirm = () => {
    const dialog = modal.confirm({
      title: t('users.deleteTitle', { name }),
      content: t('users.deleteText'),
      icon: null,
      okText: t('users.deleteConfirm'),
      okButtonProps: { danger: true },
      cancelText: t('common.cancel'),
      centered: true,
      // while the request runs the OK button spins (AntD waits for the promise) and nothing else can be clicked
      onOk: () => {
        dialog.update({
          cancelButtonProps: { disabled: true },
          closable: false,
          keyboard: false,
          maskClosable: false,
        });
        return mutation.mutateAsync(user, {
          onSuccess: () => message.success(t('users.deleted', { name })),
          onError: (error) => {
            message.error(errorMessage(error));
            dialog.update({ cancelButtonProps: { disabled: false }, keyboard: true });
          },
        });
      },
    });
  };

  return (
    <Tooltip title={reason}>
      <Button
        type="text"
        shape="circle"
        danger
        disabled={isSelf || user.isSystem}
        loading={mutation.isPending}
        icon={<Trash2 size={17} aria-hidden />}
        onClick={confirm}
        aria-label={`${t('common.delete')}: ${name}`}
      />
    </Tooltip>
  );
}
