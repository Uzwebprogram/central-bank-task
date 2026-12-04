import styles from './demo-accounts.module.css';

export const DEMO_PASSWORD = 'Demo@2026';

const ACCOUNTS = [
  { name: 'Sherzod Rahimov', email: 'admin@bank.uz', roles: 'ADMIN' },
  { name: 'Aziz Karimov', email: 'aziz.karimov@bank.uz', roles: 'PAYMENT' },
  { name: 'Dilnoza Yusupova', email: 'dilnoza.yusupova@bank.uz', roles: 'REPORTS' },
  { name: 'Sardor Toshmatov', email: 'sardor.t@bank.uz', roles: 'PAYMENT + REPORTS' },
];

/** Test accounts for reviewers: a click fills the login form. */
export function DemoAccounts({
  onPick,
  disabled,
}: {
  onPick: (email: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.grid}>
      {ACCOUNTS.map((account) => (
        <button
          key={account.email}
          type="button"
          className={styles.account}
          disabled={disabled}
          onClick={() => onPick(account.email)}
        >
          <span className={styles.name}>{account.name}</span>
          <span className={styles.email}>{account.email}</span>
          <span className={styles.roles}>{account.roles}</span>
        </button>
      ))}
    </div>
  );
}
