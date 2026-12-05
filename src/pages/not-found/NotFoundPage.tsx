import { Button } from 'antd';
import { Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { paths } from '@/shared/config';
import { ErrorScreen } from '@/shared/ui';

export function NotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 24, display: 'flex' }}>
      <ErrorScreen
        code="404"
        icon={Compass}
        title={t('errors.notFoundTitle')}
        text={t('errors.notFoundText')}
        action={
          <Button type="primary" size="large" onClick={() => navigate(paths.home)}>
            {t('common.goHome')}
          </Button>
        }
      />
    </div>
  );
}
