import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from '@/entities/session';
import { useThemeStore } from '@/entities/theme';
import { renderWithProviders } from '@/test/render';
import { LoginPage } from './LoginPage';

const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/', element: <p>home page</p> },
];

describe('login page', () => {
  beforeEach(() => useSessionStore.getState().clear());

  it('asks for email and password before sending anything', async () => {
    renderWithProviders(routes, '/login');
    await userEvent.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByText('Emailni kiriting')).toBeInTheDocument();
    expect(screen.getByText('Parolni kiriting')).toBeInTheDocument();
  });

  it('shows a generic error on a wrong password and stays on the page', async () => {
    renderWithProviders(routes, '/login');
    await userEvent.type(screen.getByLabelText('Email'), 'admin@bank.uz');
    await userEvent.type(screen.getByLabelText('Parol'), 'wrong-pass');
    await userEvent.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("Email yoki parol noto'g'ri");
    expect(screen.getByLabelText('Parol')).toHaveValue('');
    expect(useSessionStore.getState().status).toBe('guest');
  });

  it('refuses a blocked account', async () => {
    renderWithProviders(routes, '/login');
    await userEvent.type(screen.getByLabelText('Email'), 'jasur.m@bank.uz');
    await userEvent.type(screen.getByLabelText('Parol'), 'Demo@2026');
    await userEvent.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('bloklangan');
  });

  it('signs in with the right password and opens the app', async () => {
    renderWithProviders(routes, '/login');
    await userEvent.type(screen.getByLabelText('Email'), 'Admin@Bank.uz');
    await userEvent.type(screen.getByLabelText('Parol'), 'Demo@2026');
    await userEvent.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByText('home page')).toBeInTheDocument();
    await waitFor(() => expect(useSessionStore.getState().user?.email).toBe('admin@bank.uz'));
  });

  it('switches between light and dark right from the login screen', async () => {
    useThemeStore.getState().reset();
    renderWithProviders(routes, '/login');
    expect(screen.getByRole('button', { name: "Til: O'zbekcha" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: "Qorong'i rejimga o'tish" }));
    expect(useThemeStore.getState().mode).toBe('dark');
    await userEvent.click(screen.getByRole('button', { name: "Yorug' rejimga o'tish" }));
    expect(useThemeStore.getState().mode).toBe('light');
  });

  it('lets the user pick a colour before signing in', async () => {
    useThemeStore.getState().reset();
    renderWithProviders(routes, '/login');
    await userEvent.click(screen.getByRole('button', { name: 'Asosiy rang' }));
    await userEvent.click(await screen.findByRole('radio', { name: 'Qizil' }));
    expect(useThemeStore.getState()).toMatchObject({ primary: '#B91C1C', sidebarTone: 'brand' });
  });
});
