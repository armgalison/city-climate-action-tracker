import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes.constants';

export function NotFound() {
  const { t } = useTranslation();

  return (
    <>
      <title>{`${t('notFound.title')} · ${t('appName')}`}</title>
      <h1 className="text-3xl font-semibold">{t('notFound.title')}</h1>
      <Link to={ROUTES.home} className="mt-4 inline-block text-brand underline">
        {t('notFound.backHome')}
      </Link>
    </>
  );
}
