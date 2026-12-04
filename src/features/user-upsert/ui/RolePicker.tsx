import { Check, Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RoleTag, type Role } from '@/entities/role';
import styles from './user-form.module.css';

interface RolePickerProps {
  roles: Role[];
  value?: number[];
  onChange?: (value: number[]) => void;
  disabled?: boolean;
}

/** Card-style multi select. ADMIN is visible but can never be picked. */
export function RolePicker({ roles, value = [], onChange, disabled }: RolePickerProps) {
  const { t } = useTranslation();

  const toggle = (id: number) => {
    onChange?.(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  return (
    <div className={styles.roleCards} role="group" aria-label={t('userForm.rolesTitle')}>
      {roles.map((role) => {
        const on = value.includes(role.id);
        const locked = role.code === 'ADMIN';
        return (
          <button
            key={role.id}
            type="button"
            className={`${styles.roleCard} ${on ? styles.roleCardOn : ''}`}
            disabled={disabled || locked}
            aria-pressed={on}
            onClick={() => toggle(role.id)}
          >
            <span className={styles.check} aria-hidden>
              {on && <Check size={12} strokeWidth={3.4} />}
            </span>
            <span>
              <span className={styles.roleHead}>
                <RoleTag code={role.code} />
                {t(`roles.${role.code}.name`)}
                {locked && <Lock size={14} aria-hidden />}
              </span>
              <span className={styles.roleText} style={{ display: 'block' }}>
                {t(`roles.${role.code}.description`)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
