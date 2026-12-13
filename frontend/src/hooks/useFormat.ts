import { useTranslation } from 'react-i18next';

/** Number formats for the current language. */
export function useFormat() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const number = new Intl.NumberFormat(language);
  const compact = new Intl.NumberFormat(language, { notation: 'compact' });
  const percent = new Intl.NumberFormat(language, {
    style: 'percent',
    maximumFractionDigits: 1,
  });

  return {
    tonsPerYear: (value: number) =>
      t('units.tonsPerYear', { value: number.format(value) }),
    compact: (value: number) => compact.format(value),
    percent: (value: number) => percent.format(value),
  };
}
