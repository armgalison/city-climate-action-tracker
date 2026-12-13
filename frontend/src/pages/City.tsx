import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants/routes.constants';
import { CityMapImage, useCity } from '@/features/cities';
import { ActionsTable, useClimateActions } from '@/features/climate-actions';
import { ProgressDashboard } from '@/features/progress';

export function City() {
  const { t } = useTranslation();
  const { slug = '' } = useParams();
  const query = useCity(slug);
  const actions = useClimateActions(slug);

  return (
    <QueryView query={query}>
      {(city) => (
        <>
          <title>{`${city.name} · ${t('appName')}`}</title>
          <Link to={ROUTES.home} className="text-sm text-brand underline">
            {t('city.all')}
          </Link>
          <div className="mt-2 mb-6 flex items-end justify-between gap-6">
            <h1 className="text-3xl font-semibold">{city.name}</h1>
            <figure className="w-[480px] shrink-0">
              <CityMapImage city={city} />
              {city.mapVersion && (
                <figcaption className="mt-1 text-right text-xs text-ink-muted">
                  {t('map.source')}{' '}
                  <a
                    href="https://www.openstreetmap.org/copyright"
                    className="underline"
                  >
                    © OpenStreetMap
                  </a>
                </figcaption>
              )}
            </figure>
          </div>
          <div className="space-y-4">
            <ProgressDashboard citySlug={slug} />
            <Card title={t('action.plural')}>
              <QueryView query={actions}>
                {(data) => <ActionsTable actions={data} />}
              </QueryView>
            </Card>
          </div>
        </>
      )}
    </QueryView>
  );
}
