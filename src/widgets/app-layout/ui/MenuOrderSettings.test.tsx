import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { useThemeStore } from '@/entities/theme';
import { renderWithProviders } from '@/test/render';
import { MenuOrderSettings } from './MenuOrderSettings';
import { orderNavItems } from './nav-items';

const names = () =>
  within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((li) => li.textContent);

describe('menu order', () => {
  beforeEach(() => {
    useThemeStore.getState().reset();
    useSessionStore.getState().setSession({
      user: {
        id: 'u1',
        firstName: 'Aziz',
        lastName: 'Karimov',
        email: 'a@bank.uz',
        roles: ['PAYMENT'],
        lastLoginAt: null,
      },
      csrfToken: 't',
      expiresAt: '',
    });
  });

  it('keeps unknown items in their default place at the end', () => {
    const items = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
    expect(orderNavItems(items, ['c']).map((i) => i.key)).toEqual(['c', 'a', 'b']);
  });

  it('shows only the sections the user can open and moves them with the arrows', async () => {
    renderWithProviders([{ path: '/', element: <MenuOrderSettings /> }]);
    expect(names()).toEqual(['Bosh sahifa', "To'lovlar", 'Sozlamalar']);

    await userEvent.click(screen.getByRole('button', { name: 'Sozlamalar: Yuqoriga' }));
    expect(names()).toEqual(['Bosh sahifa', 'Sozlamalar', "To'lovlar"]);

    // hidden admin sections are kept in the saved order
    const saved = useThemeStore.getState().navOrder;
    expect(saved.slice(0, 3)).toEqual(['home', 'settings', 'payments']);
    expect(saved).toContain('users');
    expect(screen.getByRole('button', { name: 'Bosh sahifa: Yuqoriga' })).toBeDisabled();
  });
});
