import { Spin } from 'antd';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function FullPageSpinner({ screen }: { screen?: boolean }) {
  const { t } = useTranslation();
  if (screen) {
    return (
      <div className="boot" role="status" aria-label={t('common.loading')}>
        <div className="boot-mark">
          <ShieldCheck size={30} color="#fff" strokeWidth={2.2} aria-hidden />
        </div>
        <div className="boot-title">{t('common.appName')}</div>
        <div className="boot-sub">{t('common.org')}</div>
        <div className="boot-bar" />
      </div>
    );
  }
  return (
    <div style={{ flex: 1, minHeight: 240, display: 'grid', placeItems: 'center' }}>
      <Spin size="large" aria-label={t('common.loading')} />
    </div>
  );
}
