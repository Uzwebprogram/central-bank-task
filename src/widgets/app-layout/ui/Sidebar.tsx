import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { RoleTag } from '@/entities/role';
import { useSession } from '@/entities/session';
import { useThemeStore } from '@/entities/theme';
import { hasAnyRole } from '@/shared/contracts';
import { LogoMark } from '@/shared/ui';
import styles from './layout.module.css';
import { NAV_ITEMS, orderNavItems } from './nav-items';

export function Sidebar({
  onNavigate,
  inDrawer = false,
}: {
  onNavigate?: () => void;
  inDrawer?: boolean;
}) {
  const { t } = useTranslation();
  const { user } = useSession();
  const position = useThemeStore((s) => s.navPosition);
  // top and bottom turn the side panel into a horizontal bar (the drawer stays a panel)
  const bar = !inDrawer && (position === 'top' || position === 'bottom');
  const collapsed = useThemeStore((s) => s.sidebarCollapsed) && !inDrawer && !bar;
  const toggle = useThemeStore((s) => s.toggleSidebar);
  const navOrder = useThemeStore((s) => s.navOrder);
  const roles = user?.roles ?? [];
  const items = orderNavItems(
    NAV_ITEMS.filter((item) => !item.role || hasAnyRole(roles, [item.role])),
    navOrder,
  );

  return (
    <nav
      className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}
      aria-label={t('nav.menu')}
    >
      {!(bar && position === 'bottom') && (
        <div className={styles.logo}>
          <LogoMark />
          <div className={styles.label}>
            <span className={styles.logoName}>{t('common.appName')}</span>
            <span className={styles.logoOrg}>{t('common.org')}</span>
          </div>
        </div>
      )}
      {!bar && <div className={`${styles.group} ${styles.label}`}>{t('nav.menu')}</div>}
      {items.map(({ key, to, icon: Icon }) => (
        <NavLink
          key={key}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          title={collapsed ? t(`nav.${key}`) : undefined}
          className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
        >
          <span className={styles.itemIcon} aria-hidden>
            <Icon size={16} />
          </span>
          <span className={styles.label}>{t(`nav.${key}`)}</span>
        </NavLink>
      ))}
      {!bar && <div className={styles.spacer} />}
      {!bar && (
        <div className={`${styles.rolesBox} ${styles.label}`}>
          <span className={styles.rolesTitle}>{t('nav.yourRoles')}</span>
          <div className={styles.rolesList}>
            {roles.map((code) => (
              <RoleTag key={code} code={code} />
            ))}
          </div>
          <div className={styles.rolesHint}>{t('nav.rolesHint')}</div>
        </div>
      )}
      {!inDrawer && !bar && (
        <button
          type="button"
          className={styles.item}
          onClick={toggle}
          title={collapsed ? t('nav.expand') : undefined}
        >
          <span className={styles.itemIcon} aria-hidden>
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </span>
          <span className={styles.label}>{t('nav.collapse')}</span>
        </button>
      )}
    </nav>
  );
}
