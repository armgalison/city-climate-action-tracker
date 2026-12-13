import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useNavigate } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { ROUTES } from '@/constants/routes.constants';
import { CityForm, useCities } from '@/features/cities';
import { useFormat } from '@/hooks/useFormat';

const cityPath = (slug: string) => generatePath(ROUTES.adminCity, { slug });

export function AdminCities() {
  const { t } = useTranslation();
  const { tonsPerYear } = useFormat();
  const navigate = useNavigate();
  const cities = useCities();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <title>{`${t('admin.cities')} · ${t('appName')}`}</title>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{t('admin.cities')}</h1>
        <Button onClick={() => setAdding(true)}>{t('city.add')}</Button>
      </div>
      <Card>
        <QueryView query={cities}>
          {(data) =>
            data.length === 0 ? (
              <p>{t('city.empty')}</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {data.map((city) => (
                  <li key={city.id} className="py-3">
                    <Link
                      to={cityPath(city.slug)}
                      className="font-medium text-brand underline"
                    >
                      {city.name}
                    </Link>
                    <p className="text-sm text-ink-muted">
                      {t('city.summary', {
                        baseline: tonsPerYear(city.baselineEmissions),
                        year: city.targetYear,
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            )
          }
        </QueryView>
      </Card>
      {adding && (
        <Modal title={t('city.add')} onClose={() => setAdding(false)}>
          <CityForm
            onSaved={(city) => void navigate(cityPath(city.slug))}
            onCancel={() => setAdding(false)}
          />
        </Modal>
      )}
    </>
  );
}
