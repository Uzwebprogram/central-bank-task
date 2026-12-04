import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { resetMockDb } from '@/mocks/handlers';
import { renderWithProviders } from '@/test/render';
import { Topbar } from './Topbar';

describe('sign out', () => {
  beforeEach(() => {
    resetMockDb({ latency: 150, signedInAs: 'admin@bank.uz' });
    useSessionStore.getState().setSession({
      user: { id: 'u1', firstName: 'Sherzod', lastName: 'Rahimov', email: 'admin@bank.uz', roles: ['ADMIN'], lastLoginAt: null },
      csrfToken: 'demo-csrf-token',
      expiresAt: '',
    });
  });

  it('shows that it is signing out until the server answers', async () => {
    renderWithProviders([
      { path: '/', element: <Topbar onOpenMenu={() => undefined} /> },
      { path: '/login', element: <p>login page</p> },
    ]);
    await userEvent.click(screen.getByRole('button', { name: 'Profil menyusi' }));
    await userEvent.click(await screen.findByText('Chiqish'));
    expect(await screen.findByRole('status')).toHaveTextContent('Tizimdan chiqilmoqda…');
    expect(await screen.findByText('login page')).toBeInTheDocument();
    await waitFor(() => expect(useSessionStore.getState().status).toBe('guest'));
  });
});
