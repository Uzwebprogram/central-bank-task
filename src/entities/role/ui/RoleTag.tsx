import { useTranslation } from 'react-i18next';
import type { RoleCode } from '@/shared/contracts';
import styles from './role-tag.module.css';

export function RoleTag({ code }: { code: RoleCode }) {
  const { t } = useTranslation();
  return (
    <span className={`${styles.tag} ${styles[code]}`} title={t(`roles.${code}.name`)}>
      {code}
    </span>
  );
}
