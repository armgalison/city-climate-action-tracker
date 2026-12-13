import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate, useParams } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { ROUTES } from '@/constants/routes.constants';
import { CityForm, useCity } from '@/features/cities';

export function AdminEditCity() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { slug = '' } = useParams();
  const query = useCity(slug);
  const close = () => void navigate(generatePath(ROUTES.adminCity, { slug }));

  return (
    <QueryView query={query}>
      {(city) => (
        <>
          <title>{`${t('city.edit')} · ${t('appName')}`}</title>
          <h1 className="mb-6 text-3xl font-semibold">{t('city.edit')}</h1>
          <CityForm city={city} onSaved={close} onCancel={close} />
        </>
      )}
    </QueryView>
  );
}
