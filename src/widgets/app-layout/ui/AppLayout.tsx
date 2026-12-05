import { Drawer } from 'antd';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router-dom';
import { useThemeStore } from '@/entities/theme';
import { env, paths } from '@/shared/config';
import { FullPageSpinner } from '@/shared/ui';
import styles from './layout.module.css';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const CRUMB_KEYS: [
  string,
  'users' | 'payments' | 'reports' | 'audit' | 'apiLogs' | 'settings' | 'forbidden',
][] = [
  [paths.users, 'users'],
  [paths.payments, 'payments'],
  [paths.reports, 'reports'],
  [paths.audit, 'audit'],
  [paths.apiLogs, 'apiLogs'],
  [paths.settings, 'settings'],
  [paths.forbidden, 'forbidden'],
];

export function AppLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navPosition = useThemeStore((s) => s.navPosition);
  const crumbKey = CRUMB_KEYS.find(([prefix]) => pathname.startsWith(prefix))?.[1];

  return (
    <div className={styles.shell} data-nav={navPosition}>
      <Sidebar />
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        placement={navPosition === 'right' ? 'right' : 'left'}
        width={280}
        closable={false}
        styles={{ body: { padding: 0 } }}
      >
        <div className={styles.drawerBody}>
          <Sidebar inDrawer onNavigate={() => setDrawerOpen(false)} />
        </div>
      </Drawer>
      <div className={styles.main}>
        <Topbar
          crumb={crumbKey ? t(`nav.${crumbKey}`) : undefined}
          onOpenMenu={() => setDrawerOpen(true)}
        />
        {env.demoMode && <div className={styles.demoBanner}>{t('common.demoBanner')}</div>}
        <main className={styles.content} id="main">
          <Suspense fallback={<FullPageSpinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
