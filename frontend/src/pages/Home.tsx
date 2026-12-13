import { useTranslation } from 'react-i18next';

export function Home() {
  const { t } = useTranslation();

  return (
    <>
      <h1 className="text-3xl font-semibold">{t('home.title')}</h1>
      <p className="mt-2 text-slate-600">{t('home.description')}</p>
    </>
  );
}
