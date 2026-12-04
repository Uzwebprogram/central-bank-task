import { useTranslation } from 'react-i18next';
import { Pill } from '@/shared/ui';

export function UserStatusPill({ active }: { active: boolean }) {
  const { t } = useTranslation();
  return <Pill tone={active ? 'ok' : 'no'}>{active ? t('users.statusActive') : t('users.statusBlocked')}</Pill>;
}
