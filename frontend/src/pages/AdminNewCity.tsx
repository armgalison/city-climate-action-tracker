import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { ROUTES } from '@/constants/routes.constants';
import { CityForm } from '@/features/cities';

export function AdminNewCity() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <>
      <title>{`${t('city.add')} · ${t('appName')}`}</title>
      <h1 className="mb-6 text-3xl font-semibold">{t('city.add')}</h1>
      <CityForm
        onSaved={({ slug }) =>
          void navigate(generatePath(ROUTES.adminCity, { slug }))
        }
        onCancel={() => void navigate(ROUTES.adminCities)}
      />
    </>
  );
}
