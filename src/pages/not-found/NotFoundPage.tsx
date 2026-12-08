import { Button } from 'antd';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths } from '@/shared/config';
import { LogoMark } from '@/shared/ui';
import styles from './not-found.module.css';

export function NotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const canGoBack = window.history.length > 1;

  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>
          <LogoMark size={36} />
        </span>
        <div>
          <div className={styles.brandName}>{t('common.appName')}</div>
          <div className={styles.brandOrg}>{t('common.org')}</div>
        </div>
      </div>

      <section className={styles.body}>
        <div className={styles.code} aria-hidden>
          <span>4</span>
          <span className={styles.zero}>
            <Compass size={64} strokeWidth={1.6} />
          </span>
          <span>4</span>
        </div>
        <h1 className={styles.title}>{t('errors.notFoundTitle')}</h1>
        <p className={styles.text}>{t('errors.notFoundText')}</p>
        <code className={styles.path} title={pathname}>
          {pathname}
        </code>
        <div className={styles.actions}>
          {canGoBack && (
            <Button
              size="large"
              icon={<ArrowLeft size={16} aria-hidden />}
              onClick={() => navigate(-1)}
            >
              {t('common.back')}
            </Button>
          )}
          <Button
            type="primary"
            size="large"
            icon={<Home size={16} aria-hidden />}
            onClick={() => navigate(paths.home)}
          >
            {t('common.goHome')}
          </Button>
        </div>
      </section>
    </main>
  );
}
