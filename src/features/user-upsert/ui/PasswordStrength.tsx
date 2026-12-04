import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { inspectPassword, type PasswordCheck } from '../model/password';
import styles from './user-form.module.css';

const LEVEL_COLORS = ['var(--fg3)', '#DC2626', '#EA580C', '#CA8A04', '#16A34A', '#15803D'];

export function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation();
  const { checks, score } = inspectPassword(password);
  const levels = t('userForm.strengthLevels', { returnObjects: true }) as string[];
  const color = LEVEL_COLORS[score];

  return (
    <div aria-live="polite">
      <div className={styles.meter} aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} style={score >= i ? { background: color } : undefined} />
        ))}
      </div>
      <div className={styles.meterLabel}>
        <span>{t('userForm.strength')}</span>
        <span style={{ color, fontWeight: 700 }}>{levels[score]}</span>
      </div>
      <div className={styles.rules}>
        {(Object.keys(checks) as (keyof PasswordCheck)[]).map((rule) => (
          <span key={rule} className={`${styles.rule} ${checks[rule] ? styles.rulePassed : ''}`}>
            {checks[rule] ? (
              <Check size={14} strokeWidth={2.6} aria-hidden />
            ) : (
              <X size={14} strokeWidth={2.6} aria-hidden />
            )}
            {t(`userForm.rules.${rule}`)}
          </span>
        ))}
      </div>
    </div>
  );
}
