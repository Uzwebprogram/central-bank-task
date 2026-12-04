import { Button, Dropdown } from 'antd';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/shared/i18n';

/** Compact switcher for the header and the login screen. */
export function LanguageMenu({ variant = 'default' }: { variant?: 'default' | 'light' }) {
  const { t, i18n } = useTranslation();
  const current = LANGUAGES.find((l) => l.code === i18n.resolvedLanguage) ?? LANGUAGES[0];

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        selectable: true,
        selectedKeys: [current.code],
        items: LANGUAGES.map((l) => ({ key: l.code, label: l.label })),
        onClick: ({ key }) => void i18n.changeLanguage(key),
      }}
    >
      <Button
        shape="round"
        icon={<Languages size={16} aria-hidden />}
        aria-label={t('nav.language')}
        style={
          variant === 'light'
            ? {
                background: 'rgba(255,255,255,.12)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,.25)',
              }
            : undefined
        }
      >
        {current.short}
      </Button>
    </Dropdown>
  );
}
