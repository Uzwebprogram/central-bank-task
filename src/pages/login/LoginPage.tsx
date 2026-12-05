import { Alert, Form } from 'antd';
import { ClipboardCheck, Cookie, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { SplashScreen } from '@/widgets/splash-screen';
import { DEMO_PASSWORD, DemoAccounts, LoginForm } from '@/features/auth';
import { LanguageMenu } from '@/features/language-switcher';
import { ColorButton, ThemeToggle } from '@/features/theme-switcher';
import { useSession, type Credentials } from '@/entities/session';
import { env, paths } from '@/shared/config';
import { LogoMark } from '@/shared/ui';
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

  // codes the backend puts on /login after a failed sign-in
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
      <SplashScreen />
      <section className={styles.brand}>
        <div className={styles.ring} />
        <div className={styles.brandTop}>
          <div className={styles.logo}>
            <LogoMark size={44} />
            <div>
              <span className={styles.logoName}>{t('common.appName')}</span>
              <span className={styles.logoTag}>{t('common.appTagline')}</span>
            </div>
          </div>
          <div className={styles.tools}>
            <LanguageMenu tone="onBrand" />
            <ThemeToggle tone="onBrand" />
            <ColorButton tone="onBrand" />
          </div>
        </div>
        <div className={styles.hero}>
          <h1>{t('auth.heroTitle')}</h1>
          <p>{t('auth.heroText')}</p>
        </div>
        {env.showDemoAccounts ? (
          <div className={styles.demo}>
            <span className={styles.demoTitle}>{t('auth.demoTitle')}</span>
            <DemoAccounts onPick={pickDemo} disabled={signingIn} />
            <span className={styles.demoNote}>
              {t('auth.demoNote')} · {t('auth.blockedHint')}
            </span>
          </div>
        ) : (
          <div className={styles.points}>
            <span>
              <Cookie size={18} aria-hidden />
              {t('auth.securityPoints.cookie')}
            </span>
            <span>
              <ShieldCheck size={18} aria-hidden />
              {t('auth.securityPoints.csrf')}
            </span>
            <span>
              <ClipboardCheck size={18} aria-hidden />
              {t('auth.securityPoints.audit')}
            </span>
          </div>
        )}
      </section>

      <section className={styles.formSide}>
        <div className={styles.form}>
          <div>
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
          <div className={styles.note}>
            <ShieldCheck size={18} aria-hidden />
            <span>{t('auth.passwordNote')}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
