import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { resetMockDb } from '@/mocks/handlers';
import { renderWithProviders } from '@/test/render';
import { UsersTable } from './UsersTable';

describe('users table', () => {
  it('opens the next page when a page number is clicked', async () => {
    resetMockDb({ signedInAs: 'admin@bank.uz' });
    useSessionStore.getState().setSession({
      user: {
        id: 'u1',
        firstName: 'Test',
        lastName: 'Admin',
        email: 'admin@bank.uz',
        roles: ['ADMIN'],
        lastLoginAt: null,
      },
      csrfToken: 'demo-csrf-token',
      expiresAt: '',
    });
    const { router } = renderWithProviders(
      [{ path: '/users', element: <UsersTable onCreate={() => {}} /> }],
      '/users',
    );

    const page2 = await screen.findByTitle('2');
    await userEvent.click(page2);

    await waitFor(() => expect(router.state.location.search).toBe('?page=2'));
    await waitFor(() =>
      expect(document.querySelector('.ant-pagination-item-active')?.textContent).toBe('2'),
    );
  });
});
