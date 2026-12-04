import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import 'dayjs/locale/uz-latn';
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { ru } from './locales/ru';
import { uz } from './locales/uz';

export const LANGUAGES = [
  { code: 'uz', label: "O'zbekcha", short: 'UZ' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'en', label: 'English', short: 'EN' },
] as const;

export type Language = (typeof LANGUAGES)[number]['code'];

const DAYJS_LOCALE: Record<Language, string> = { uz: 'uz-latn', ru: 'ru', en: 'en' };

export function currentLanguage(): Language {
  const lng = i18n.resolvedLanguage ?? 'uz';
  return (LANGUAGES.some((l) => l.code === lng) ? lng : 'uz') as Language;
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { uz: { translation: uz }, ru: { translation: ru }, en: { translation: en } },
    fallbackLng: 'uz',
    supportedLngs: LANGUAGES.map((l) => l.code),
    interpolation: { escapeValue: false },
    detection: {
      order: ['querystring', 'localStorage'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'urm-lang',
      caches: ['localStorage'],
    },
    returnNull: false,
  });

function syncLanguage(lng: string) {
  const code = (LANGUAGES.some((l) => l.code === lng) ? lng : 'uz') as Language;
  dayjs.locale(DAYJS_LOCALE[code]);
  document.documentElement.lang = code;
}

syncLanguage(currentLanguage());
i18n.on('languageChanged', syncLanguage);

export { i18n };
