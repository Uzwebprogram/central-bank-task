import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMockDb } from '@/mocks/handlers';
import { setCsrfToken } from '@/shared/api';
import { renderWithProviders } from '@/test/render';
import { UserForm } from './UserForm';

const noop = () => undefined;

function Harness({ onDone }: { onDone: () => void }) {
  const [actions, setActions] = useState<ReactNode>(null);
  return (
    <>
      <div>{actions}</div>
      <UserForm onDone={onDone} onCancel={noop} renderActions={setActions} />
    </>
  );
}

function setup() {
  const onDone = vi.fn();
  const view = renderWithProviders([{ path: '/', element: <Harness onDone={onDone} /> }]);
  return { ...view, onDone, user: userEvent.setup() };
}

describe('UserForm', () => {
  beforeEach(() => {
    resetMockDb({ signedInAs: 'admin@bank.uz' });
    setCsrfToken('demo-csrf-token');
  });

  it('shows client-side errors for an empty form', async () => {
    const { user, onDone } = setup();
    await user.click(screen.getByRole('button', { name: 'Saqlash' }));
    expect(await screen.findByText('Ismni kiriting')).toBeInTheDocument();
    expect(screen.getByText('Familiyani kiriting')).toBeInTheDocument();
    expect(screen.getByText('Emailni kiriting')).toBeInTheDocument();
    expect(screen.getByText('Parolni kiriting')).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('rejects names with digits and weak passwords', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText('Ism'), 'Ali2');
    await user.type(screen.getByLabelText('Parol'), 'password');
    await user.click(screen.getByRole('button', { name: 'Saqlash' }));
    expect(
      await screen.findByText("Faqat harflar, apostrof va defis bo'lishi mumkin"),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Parol kamida 8 belgi/).length).toBeGreaterThan(0);
  });

  it('keeps ADMIN locked in the role picker', async () => {
    setup();
    const admin = await screen.findByRole('button', { name: /Administrator/ });
    expect(admin).toBeDisabled();
  });

  it('puts the server error under the email field', async () => {
    const { user, onDone } = setup();
    await user.type(screen.getByLabelText('Ism'), "O'tkir");
    await user.type(screen.getByLabelText('Familiya'), 'Nazarov');
    await user.type(screen.getByLabelText('Email'), 'aziz.karimov@bank.uz');
    await user.type(screen.getByLabelText('Parol'), 'Strong!Pass1');
    await user.click(await screen.findByRole('button', { name: /To'lovlar/ }));
    await user.click(screen.getByRole('button', { name: 'Saqlash' }));
    await waitFor(() =>
      expect(
        screen.getAllByText('Bunday email bilan foydalanuvchi allaqachon mavjud').length,
      ).toBeGreaterThan(0),
    );
    expect(onDone).not.toHaveBeenCalled();
  });

  it('creates a user with valid data', async () => {
    const { user, onDone } = setup();
    await user.type(screen.getByLabelText('Ism'), 'Abdul-Aziz');
    await user.type(screen.getByLabelText('Familiya'), 'Rasulov');
    await user.type(screen.getByLabelText('Email'), 'abdulaziz.r@bank.uz');
    await user.type(screen.getByLabelText('Parol'), 'Strong!Pass1');
    await user.click(await screen.findByRole('button', { name: /Hisobotlar/ }));
    await user.click(screen.getByRole('button', { name: 'Saqlash' }));
    await waitFor(() =>
      expect(onDone).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'abdulaziz.r@bank.uz' }),
      ),
    );
  });

  it('leaves the page after saving without the unsaved-changes prompt', async () => {
    function Page() {
      const navigate = useNavigate();
      const [actions, setActions] = useState<ReactNode>(null);
      return (
        <>
          <div>{actions}</div>
          <UserForm onDone={() => navigate('/users')} onCancel={noop} renderActions={setActions} />
        </>
      );
    }
    const user = userEvent.setup();
    renderWithProviders([
      { path: '/', element: <Page /> },
      { path: '/users', element: <p>users list</p> },
    ]);
    await user.type(screen.getByLabelText('Ism'), 'Bobur');
    await user.type(screen.getByLabelText('Familiya'), 'Qodirov');
    await user.type(screen.getByLabelText('Email'), 'bobur.q@bank.uz');
    await user.type(screen.getByLabelText('Parol'), 'Strong!Pass1');
    await user.click(await screen.findByRole('button', { name: /To'lovlar/ }));
    await user.click(screen.getByRole('button', { name: 'Saqlash' }));
    expect(await screen.findByText('users list')).toBeInTheDocument();
    expect(screen.queryByText("Saqlanmagan o'zgarishlar bor")).not.toBeInTheDocument();
  });
});
