import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants/routes.constants';
import { useCity } from '@/features/cities';
import { ActionsTable, useClimateActions } from '@/features/climate-actions';
import { ProgressDashboard } from '@/features/progress';

export function City() {
  const { t } = useTranslation();
  const { slug = '' } = useParams();
  const city = useCity(slug);
  const actions = useClimateActions(slug);

  return (
    <QueryView query={city}>
      {({ name }) => (
        <>
          <title>{`${name} · ${t('appName')}`}</title>
          <Link to={ROUTES.home} className="text-sm text-brand underline">
            {t('city.all')}
          </Link>
          <h1 className="mt-2 mb-6 text-3xl font-semibold">{name}</h1>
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
