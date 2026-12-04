import { Button } from 'antd';
import { Lock } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths } from '@/shared/config';
import type { RoleCode } from '@/shared/contracts';
import { ErrorScreen } from '@/shared/ui';

export function ForbiddenPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const required = (useLocation().state as { required?: RoleCode[] } | null)?.required;

  return (
    <ErrorScreen
      code="403"
      icon={Lock}
      title={t('errors.forbiddenTitle')}
      text={
        required?.length ? (
          <Trans
            i18nKey="errors.forbiddenText"
            values={{ roles: required.join(' / ') }}
            components={{ b: <b /> }}
          />
        ) : (
          t('errors.forbiddenGeneric')
        )
      }
      action={
        <Button type="primary" size="large" onClick={() => navigate(paths.home)}>
          {t('common.goHome')}
        </Button>
      }
    />
  );
}
