import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/render';
import type { SessionUser } from '@/shared/contracts';
import { useSessionStore } from '../model/store';
import { PrivateComponent } from './PrivateComponent';
import { PrivateRoute } from './PrivateRoute';

const base: SessionUser = {
  id: 'u1',
  firstName: 'Aziz',
  lastName: 'Karimov',
  email: 'aziz.karimov@bank.uz',
  roles: ['PAYMENT'],
  lastLoginAt: null,
};

function signIn(roles: SessionUser['roles']) {
  useSessionStore.getState().setSession({ user: { ...base, roles }, csrfToken: 't', expiresAt: '' });
}

const routes = [
  { path: '/login', element: <p>login page</p> },
  { path: '/forbidden', element: <p>forbidden page</p> },
  {
    element: <PrivateRoute />,
    children: [
      { path: '/', element: <p>home page</p> },
      {
        element: <PrivateRoute roles={['PAYMENT']} />,
        children: [{ path: '/payments', element: <p>payments page</p> }],
      },
      {
        element: <PrivateRoute roles={['ADMIN']} />,
        children: [{ path: '/users', element: <p>users page</p> }],
      },
    ],
  },
];

describe('PrivateRoute', () => {
  beforeEach(() => useSessionStore.getState().clear());

  it('sends guests to the login page', () => {
    renderWithProviders(routes, '/payments');
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('shows a spinner while the session is being restored', () => {
    useSessionStore.setState({ status: 'loading', user: null });
    renderWithProviders(routes, '/');
    expect(screen.queryByText('home page')).not.toBeInTheDocument();
    expect(screen.queryByText('login page')).not.toBeInTheDocument();
  });

  it('lets a user with the right role in', () => {
    signIn(['PAYMENT']);
    renderWithProviders(routes, '/payments');
    expect(screen.getByText('payments page')).toBeInTheDocument();
  });

  it('sends a user without the role to 403', () => {
    signIn(['REPORTS']);
    renderWithProviders(routes, '/payments');
    expect(screen.getByText('forbidden page')).toBeInTheDocument();
  });

  it('treats ADMIN as allowed everywhere', () => {
    signIn(['ADMIN']);
    renderWithProviders(routes, '/payments');
    expect(screen.getByText('payments page')).toBeInTheDocument();
  });

  it('keeps PAYMENT users out of admin pages', () => {
    signIn(['PAYMENT']);
    renderWithProviders(routes, '/users');
    expect(screen.getByText('forbidden page')).toBeInTheDocument();
  });
});

describe('PrivateComponent', () => {
  beforeEach(() => useSessionStore.getState().clear());

  const view = (
    <PrivateComponent roles={['REPORTS']} fallback={<span>no access</span>}>
      <span>secret</span>
    </PrivateComponent>
  );

  it('renders children for an allowed role', () => {
    signIn(['PAYMENT', 'REPORTS']);
    renderWithProviders([{ path: '/', element: view }]);
    expect(screen.getByText('secret')).toBeInTheDocument();
  });

  it('renders the fallback otherwise', () => {
    signIn(['PAYMENT']);
    renderWithProviders([{ path: '/', element: view }]);
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
    expect(screen.getByText('no access')).toBeInTheDocument();
  });
});
