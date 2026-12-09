import { Alert, Form } from 'antd';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { DEMO_PASSWORD, DemoAccounts, LoginForm } from '@/features/auth';
import { LanguageMenu } from '@/features/language-switcher';
import { ColorButton, ThemeToggle } from '@/features/theme-switcher';
import { useSession, type Credentials } from '@/entities/session';
import { env, paths } from '@/shared/config';
import styles from './login.module.css';

interface LocationState {
  from?: { pathname: string; search?: string };
  loggedOut?: boolean;
}

export function LoginPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const { status } = useSession();
  const [form] = Form.useForm<Credentials>();
  const [signingIn, setSigningIn] = useState(false);
  const state = (location.state ?? {}) as LocationState;
  const params = new URLSearchParams(location.search);
  const returnTo = state.from ? `${state.from.pathname}${state.from.search ?? ''}` : paths.home;
  const error = params.get('error');

  const pickDemo = (email: string) => {
    form.setFieldsValue({ email, password: DEMO_PASSWORD });
    form.submit();
  };

  const loginErrorText = (code: string): string => {
    switch (code) {
      case 'blocked':
        return t('errors.codes.USER_BLOCKED');
      case 'no_access':
        return t('auth.noAccess');
      case 'login_expired':
        return t('auth.loginExpired');
      case 'idp_unavailable':
        return t('errors.codes.IDENTITY_PROVIDER_ERROR');
      default:
        return t('auth.loginFailed');
    }
  };

  if (status === 'authenticated') return <Navigate to={returnTo} replace />;

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.formSide}>
          <div className={styles.top}>
            <div className={styles.logo}>
              <span className={styles.mark} aria-hidden>
                <ShieldCheck size={20} strokeWidth={2.2} />
              </span>
              <div>
                <span className={styles.logoName}>{t('common.appName')}</span>
                <span className={styles.logoTag}>{t('common.appTagline')}</span>
              </div>
            </div>
            <div className={styles.tools}>
              <LanguageMenu />
              <ThemeToggle />
              <ColorButton />
            </div>
          </div>

          <div className={styles.form}>
            <div className={styles.heading}>
              <h2>{t('auth.title')}</h2>
              <p>{t('auth.subtitle')}</p>
            </div>
            <LoginForm
              form={form}
              returnTo={returnTo}
              onPendingChange={setSigningIn}
              notice={
                <>
                  {(state.loggedOut || params.has('logged_out')) && (
                    <Alert
                      type="success"
                      showIcon
                      message={t('auth.loggedOut')}
                      style={{ marginBottom: 20 }}
                    />
                  )}
                  {error === 'session_expired' && (
                    <Alert
                      type="warning"
                      showIcon
                      message={t('auth.sessionExpired')}
                      style={{ marginBottom: 20 }}
                    />
                  )}
                  {error && error !== 'session_expired' && (
                    <Alert
                      type="error"
                      showIcon
                      message={loginErrorText(error)}
                      style={{ marginBottom: 20 }}
                    />
                  )}
                </>
              }
            />
            {env.showDemoAccounts && (
              <div className={styles.demo}>
                <span className={styles.demoTitle}>{t('auth.demoTitle')}</span>
                <DemoAccounts onPick={pickDemo} disabled={signingIn} />
                <span className={styles.demoNote}>
                  {t('auth.demoNote')} · {t('auth.blockedHint')}
                </span>
              </div>
            )}
          </div>
        </section>

        <section className={styles.photo} aria-hidden>
          <div className={styles.photoText}>
            <h1>{t('auth.heroTitle')}</h1>
            <p>{t('auth.heroText')}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
