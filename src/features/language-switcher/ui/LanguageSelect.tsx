import { Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '@/shared/i18n';

export function LanguageSelect({ width = 200 }: { width?: number }) {
  const { t, i18n } = useTranslation();
  return (
    <Select<Language>
      value={(i18n.resolvedLanguage ?? 'uz') as Language}
      onChange={(lng) => void i18n.changeLanguage(lng)}
      options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
      style={{ width }}
      aria-label={t('nav.language')}
    />
  );
}
