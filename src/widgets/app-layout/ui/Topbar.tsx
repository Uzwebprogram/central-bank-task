import { Dropdown, Popover } from 'antd';
import { Bell, ChevronRight, LogOut, Menu, Palette, Settings } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useLogout } from '@/features/auth';
import { LanguageMenu } from '@/features/language-switcher';
import { ThemeQuickPanel } from '@/features/theme-switcher';
import { useSession } from '@/entities/session';
import { UserAvatar } from '@/entities/user';
import { paths } from '@/shared/config';
import { BusyOverlay } from '@/shared/ui';
import styles from './layout.module.css';

export function Topbar({ crumb, onOpenMenu }: { crumb?: string; onOpenMenu: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logout, pending: loggingOut } = useLogout();
  const { user } = useSession();
  const [themeOpen, setThemeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!user) return null;

  return (
    <header className={styles.topbar}>
      {loggingOut && <BusyOverlay text={t('nav.loggingOut')} />}
      <button
        type="button"
        className={`${styles.iconButton} ${styles.burger}`}
        onClick={onOpenMenu}
        aria-label={t('nav.openMenu')}
      >
        <Menu size={18} />
      </button>
      <nav className={styles.crumbs} aria-label="breadcrumb">
        <span className={crumb ? styles.crumbParent : undefined}>{t('nav.home')}</span>
        {crumb && (
          <>
            <ChevronRight size={13} aria-hidden className={styles.crumbParent} />
            <b className={styles.crumbCurrent}>{crumb}</b>
          </>
        )}
      </nav>
      <LanguageMenu />
      <button type="button" className={styles.iconButton} aria-label={t('nav.notifications')}>
        <Bell size={18} />
      </button>
      <Popover
        trigger="click"
        placement="bottomRight"
        open={themeOpen}
        onOpenChange={setThemeOpen}
        content={<ThemeQuickPanel onNavigate={() => setThemeOpen(false)} />}
      >
        <button type="button" className={styles.iconButton} aria-label={t('nav.themeButton')}>
          <Palette size={18} />
        </button>
      </Popover>
      <Dropdown
        disabled={loggingOut}
        open={profileOpen && !loggingOut}
        onOpenChange={setProfileOpen}
        trigger={['click']}
        placement="bottomRight"
        menu={{
          items: [
            { key: 'settings', icon: <Settings size={16} />, label: t('nav.profileSettings') },
            { type: 'divider' },
            {
              key: 'logout',
              icon: <LogOut size={16} />,
              label: t('nav.logout'),
              danger: true,
              disabled: loggingOut,
            },
          ],
          onClick: ({ key }) => {
            setProfileOpen(false);
            if (key === 'settings') navigate(paths.settings);
            if (key === 'logout') void logout();
          },
        }}
      >
        <button type="button" className={styles.profile} aria-label={t('nav.profileMenu')}>
          <UserAvatar firstName={user.firstName} lastName={user.lastName} />
          <span className={styles.profileText}>
            <span className={styles.profileName}>
              {user.firstName} {user.lastName}
            </span>
            <span className={styles.profileEmail}>{user.email}</span>
          </span>
        </button>
      </Dropdown>
    </header>
  );
}
