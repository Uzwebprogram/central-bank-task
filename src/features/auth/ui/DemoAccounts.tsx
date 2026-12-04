import { App } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore } from '@/entities/session';
import { errorMessage } from '@/shared/api';
import styles from './demo-accounts.module.css';

const ACCOUNTS = [
  { name: 'Sherzod Rahimov', email: 'admin@bank.uz', roles: 'ADMIN' },
  { name: 'Aziz Karimov', email: 'aziz.karimov@bank.uz', roles: 'PAYMENT' },
  { name: 'Dilnoza Yusupova', email: 'dilnoza.yusupova@bank.uz', roles: 'REPORTS' },
  { name: 'Sardor Toshmatov', email: 'sardor.t@bank.uz', roles: 'PAYMENT + REPORTS' },
];

/** Only rendered in the demo build, where the API is mocked in the browser. */
export function DemoAccounts({ returnTo }: { returnTo: string }) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const setSession = useSessionStore((s) => s.setSession);
  const [pending, setPending] = useState<string | null>(null);

  const signIn = async (email: string) => {
    setPending(email);
    try {
      const { data } = await sessionApi.demoLogin(email);
      setSession(data);
      navigate(returnTo, { replace: true });
    } catch (error) {
      message.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <div className={styles.grid}>
      {ACCOUNTS.map((account) => (
        <button
          key={account.email}
          type="button"
          className={styles.account}
          disabled={pending !== null}
          onClick={() => void signIn(account.email)}
        >
          <span className={styles.name}>{account.name}</span>
          <span className={styles.email}>{account.email}</span>
          <span className={styles.roles}>{account.roles}</span>
        </button>
      ))}
    </div>
  );
}
