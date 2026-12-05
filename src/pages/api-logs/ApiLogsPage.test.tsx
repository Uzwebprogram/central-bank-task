import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetMockDb } from '@/mocks/handlers';
import { renderWithProviders } from '@/test/render';
import { ApiLogsPage } from './ApiLogsPage';

describe('API log page', () => {
  beforeEach(() => resetMockDb({ signedInAs: 'admin@bank.uz' }));

  it('shows who called which API, from where, with the result', async () => {
    renderWithProviders([{ path: '/', element: <ApiLogsPage /> }]);
    expect(await screen.findAllByText('/api/v1/auth/login')).toHaveLength(1);
    const row = screen.getByText('/api/v1/auth/login').closest('tr')!;
    expect(within(row).getByText('Tizimga kirmagan')).toBeInTheDocument();
    expect(within(row).getByText('401')).toBeInTheDocument();
  });

  it('opens a row to show the sent data with the password hidden', async () => {
    renderWithProviders([{ path: '/', element: <ApiLogsPage /> }]);
    const row = (await screen.findByText('/api/v1/auth/login')).closest('tr')!;
    await userEvent.click(within(row).getByRole('button'));
    expect(await screen.findByText(/"password": "\[hidden\]"/)).toBeInTheDocument();
    expect(screen.getAllByText('10.20.1.15').length).toBeGreaterThan(0);
  });

  it('filters to changes only', async () => {
    renderWithProviders([{ path: '/', element: <ApiLogsPage /> }]);
    await screen.findByText('/api/v1/payments');
    await userEvent.click(screen.getByText("Faqat o'zgarishlar"));
    await waitFor(() => expect(screen.queryByText('/api/v1/payments')).not.toBeInTheDocument());
    expect(screen.getByText('/api/v1/auth/login')).toBeInTheDocument();
  });
});
