import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { LANGUAGES } from './languages';
import en from './locales/en/translation.json';
import ptBR from './locales/pt-BR/translation.json';

// Keeps screen readers and hyphenation in step with the chosen language.
i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
});

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, 'pt-BR': { translation: ptBR } },
    supportedLngs: LANGUAGES.map(({ code }) => code),
    fallbackLng: 'en',
    // Resources are bundled, so the first render is already translated.
    initAsync: false,
    // English unless the visitor picked a language before.
    detection: { order: ['localStorage'], caches: ['localStorage'] },
    interpolation: { escapeValue: false }, // React already escapes.
  });

export { i18n };
