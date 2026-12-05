import { lazy } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { AppLayout } from '@/widgets/app-layout';
import { PrivateRoute } from '@/entities/session';
import { paths } from '@/shared/config';
import { SessionBootstrap } from '../providers/SessionBootstrap';

// route-level code splitting
const LoginPage = lazy(() => import('@/pages/login').then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() =>
  import('@/pages/dashboard').then((m) => ({ default: m.DashboardPage })),
);
const UsersPage = lazy(() => import('@/pages/users').then((m) => ({ default: m.UsersPage })));
const UserFormPage = lazy(() =>
  import('@/pages/user-form').then((m) => ({ default: m.UserFormPage })),
);
const PaymentsPage = lazy(() =>
  import('@/pages/payments').then((m) => ({ default: m.PaymentsPage })),
);
const ReportsPage = lazy(() => import('@/pages/reports').then((m) => ({ default: m.ReportsPage })));
const AuditPage = lazy(() => import('@/pages/audit').then((m) => ({ default: m.AuditPage })));
const ApiLogsPage = lazy(() =>
  import('@/pages/api-logs').then((m) => ({ default: m.ApiLogsPage })),
);
const SettingsPage = lazy(() =>
  import('@/pages/settings').then((m) => ({ default: m.SettingsPage })),
);
const ForbiddenPage = lazy(() =>
  import('@/pages/forbidden').then((m) => ({ default: m.ForbiddenPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage })),
);

export const router = createBrowserRouter([
  {
    element: (
      <SessionBootstrap onExpired={(to) => void router.navigate(to, { replace: true })}>
        <Outlet />
      </SessionBootstrap>
    ),
    children: [
      { path: paths.login, element: <LoginPage /> },
      {
        element: <PrivateRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <DashboardPage /> },
              {
                element: <PrivateRoute roles={['ADMIN']} />,
                children: [
                  { path: paths.users, element: <UsersPage /> },
                  { path: paths.userCreate, element: <UserFormPage /> },
                  { path: paths.userEdit(), element: <UserFormPage /> },
                  { path: paths.audit, element: <AuditPage /> },
                  { path: paths.apiLogs, element: <ApiLogsPage /> },
                ],
              },
              {
                element: <PrivateRoute roles={['PAYMENT']} />,
                children: [{ path: paths.payments, element: <PaymentsPage /> }],
              },
              {
                element: <PrivateRoute roles={['REPORTS']} />,
                children: [{ path: paths.reports, element: <ReportsPage /> }],
              },
              { path: paths.settings, element: <SettingsPage /> },
              { path: paths.forbidden, element: <ForbiddenPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
