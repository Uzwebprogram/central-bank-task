import { Button, Input, Tooltip } from 'antd';
import { KeyRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ActiveSessions } from '@/widgets/active-sessions';
import { MenuOrderSettings } from '@/widgets/app-layout';
import { LanguageSelect } from '@/features/language-switcher';
import { AppearanceSettings } from '@/features/theme-switcher';
import { useSession } from '@/entities/session';
import { useThemeStore } from '@/entities/theme';
import { UserAvatar } from '@/entities/user';
import { Card, PageHeader } from '@/shared/ui';
import styles from './settings.module.css';

export function SettingsPage() {
  const { t } = useTranslation();
  const { user } = useSession();
  const reset = useThemeStore((s) => s.reset);

  if (!user) return null;

  return (
    <>
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        actions={
          <Button size="large" onClick={reset}>
            {t('settings.reset')}
          </Button>
        }
      />
      <div className={styles.grid}>
        <div className={styles.column}>
          <Card className={styles.stack}>
            <span className={styles.title}>{t('settings.appearance')}</span>
            <AppearanceSettings />
            <div className={styles.row}>
              <span className={styles.label}>{t('settings.language')}</span>
              <LanguageSelect />
            </div>
          </Card>
          <Card className={styles.stack} style={{ gap: 14 }}>
            <div>
              <span className={styles.title}>{t('settings.menuOrder')}</span>
              <div style={{ fontSize: 12.5, color: 'var(--fg2)', marginTop: 4 }}>
                {t('settings.menuOrderHint')}
              </div>
            </div>
            <MenuOrderSettings />
          </Card>
        </div>
        <div className={styles.column}>
          <Card className={styles.stack} style={{ gap: 14 }}>
            <span className={styles.title}>{t('settings.profile')}</span>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <UserAvatar firstName={user.firstName} lastName={user.lastName} size={52} />
              <div>
                <b>
                  {user.firstName} {user.lastName}
                </b>
                <div style={{ fontSize: 12.5, color: 'var(--fg2)' }}>{user.email}</div>
              </div>
            </div>
            <div className={styles.two}>
              <label className={styles.field}>
                {t('userForm.firstName')}
                <Input value={user.firstName} readOnly size="large" />
              </label>
              <label className={styles.field}>
                {t('userForm.lastName')}
                <Input value={user.lastName} readOnly size="large" />
              </label>
            </div>
            <Tooltip title={t('settings.changePasswordHint')}>
              <Button
                icon={<KeyRound size={15} aria-hidden />}
                style={{ alignSelf: 'flex-start' }}
                href="/api/v1/auth/account"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('settings.changePassword')}
              </Button>
            </Tooltip>
          </Card>
          <ActiveSessions />
        </div>
      </div>
    </>
  );
}
