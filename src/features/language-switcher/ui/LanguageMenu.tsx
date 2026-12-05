import { Dropdown } from 'antd';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/shared/i18n';
import { IconButton } from '@/shared/ui';
import { Flag } from './Flag';

/** Round flag button for the header and the login screen. */
export function LanguageMenu({ tone = 'default' }: { tone?: 'default' | 'onBrand' }) {
  const { t, i18n } = useTranslation();
  const current = LANGUAGES.find((l) => l.code === i18n.resolvedLanguage) ?? LANGUAGES[0];

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        selectable: true,
        selectedKeys: [current.code],
        items: LANGUAGES.map((l) => ({
          key: l.code,
          icon: <Flag code={l.code} size={18} />,
          label: l.label,
        })),
        onClick: ({ key }) => void i18n.changeLanguage(key),
      }}
    >
      <IconButton tone={tone} aria-label={`${t('nav.language')}: ${current.label}`}>
        <Flag code={current.code} size={24} />
      </IconButton>
    </Dropdown>
  );
}
