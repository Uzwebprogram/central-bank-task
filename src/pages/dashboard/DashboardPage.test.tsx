import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { resetMockDb } from '@/mocks/handlers';
import type { SessionUser } from '@/shared/contracts';
import { renderWithProviders } from '@/test/render';
import { DashboardPage } from './DashboardPage';

function signIn(email: string, roles: SessionUser['roles']) {
  resetMockDb({ signedInAs: email });
  useSessionStore.getState().setSession({
    user: { id: 'u1', firstName: 'Test', lastName: 'User', email, roles, lastLoginAt: null },
    csrfToken: 'demo-csrf-token',
    expiresAt: '',
  });
}

describe('dashboard', () => {
  it('shows an admin every chart and the latest payments', async () => {
    signIn('admin@bank.uz', ['ADMIN']);
    renderWithProviders([{ path: '/', element: <DashboardPage /> }]);

    for (const title of [
      "To'lovlar dinamikasi",
      "To'lovlar holati",
      'Oylik tushum',
      'Rollar taqsimoti',
      "API so'rovlari",
      "Ko'p chaqirilgan API",
    ]) {
      expect(await screen.findByText(title)).toBeInTheDocument();
    }
    expect(await screen.findByText("So'nggi to'lovlar")).toBeInTheDocument();
    expect((await screen.findAllByText(/^PAY-/)).length).toBeGreaterThan(0);
  });

  it('only asks for what the role allows', async () => {
    signIn('dilnoza.yusupova@bank.uz', ['REPORTS']);
    renderWithProviders([{ path: '/', element: <DashboardPage /> }]);

    expect(await screen.findByText('Oylik tushum')).toBeInTheDocument();
    expect(screen.queryByText("To'lovlar dinamikasi")).not.toBeInTheDocument();
    expect(screen.queryByText("API so'rovlari")).not.toBeInTheDocument();
    expect(screen.queryByText("So'nggi to'lovlar")).not.toBeInTheDocument();
    expect(screen.queryByText("Ma'lumotni yuklab bo'lmadi")).not.toBeInTheDocument();
  });
});
