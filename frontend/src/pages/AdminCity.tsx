import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ROUTES } from '@/constants/routes.constants';
import { ImportAction } from '@/features/action-import';
import { CityForm, useCity } from '@/features/cities';
import { ActionForm, ActionsManager } from '@/features/climate-actions';
import { useFormat } from '@/hooks/useFormat';

export function AdminCity() {
  const { t } = useTranslation();
  const { tonsPerYear } = useFormat();
  const { slug = '' } = useParams();
  const query = useCity(slug);
  const [dialog, setDialog] = useState<'city' | 'add' | 'import'>();
  const close = () => setDialog(undefined);

  return (
    <QueryView query={query}>
      {(city) => (
        <>
          <title>{`${city.name} · ${t('admin.area')}`}</title>
          <Link
            to={ROUTES.adminCities}
            className="text-sm text-brand underline"
          >
            {t('city.all')}
          </Link>
          <div className="mt-2 mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold">{city.name}</h1>
              <p className="mt-1 text-ink-muted">
                {t('city.summary', {
                  baseline: tonsPerYear(city.baselineEmissions),
                  year: city.targetYear,
                })}
              </p>
              <Link
                to={generatePath(ROUTES.city, { slug })}
                className="text-sm text-brand underline"
              >
                {t('admin.viewPublicPage')}
              </Link>
            </div>
            <Button variant="secondary" onClick={() => setDialog('city')}>
              {t('city.edit')}
            </Button>
          </div>
          <Card title={t('action.plural')}>
            <div className="mb-4 flex gap-2">
              <Button onClick={() => setDialog('add')}>
                {t('action.add')}
              </Button>
              <Button variant="secondary" onClick={() => setDialog('import')}>
                {t('import.title')}
              </Button>
            </div>
            <ActionsManager citySlug={slug} />
          </Card>
          {dialog === 'city' && (
            <Modal title={t('city.edit')} onClose={close}>
              <CityForm city={city} onSaved={close} onCancel={close} />
            </Modal>
          )}
          {dialog === 'add' && (
            <Modal title={t('action.add')} onClose={close}>
              <ActionForm citySlug={slug} onSaved={close} onCancel={close} />
            </Modal>
          )}
          {dialog === 'import' && (
            <Modal title={t('import.title')} onClose={close}>
              <ImportAction citySlug={slug} onSaved={close} onCancel={close} />
            </Modal>
          )}
        </>
      )}
    </QueryView>
  );
}
