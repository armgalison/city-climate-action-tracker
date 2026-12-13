import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { ROUTES } from '@/constants/routes.constants';
import { type City, CityMapImage, useCities } from '@/features/cities';
import { TrackBadge, useProgress } from '@/features/progress';
import { useFormat } from '@/hooks/useFormat';

export function Home() {
  const { t } = useTranslation();
  const cities = useCities();

  return (
    <>
      <title>{t('appName')}</title>
      <h1 className="text-3xl font-semibold">{t('home.title')}</h1>
      <p className="mt-2 mb-8 text-ink-muted">{t('home.description')}</p>
      <QueryView query={cities}>
        {(data) =>
          data.length === 0 ? (
            <p>{t('city.empty')}</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {data.map((city) => (
                <li key={city.id}>
                  <CityCard city={city} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryView>
    </>
  );
}

function CityCard({ city }: { city: City }) {
  const { t } = useTranslation();
  const { tonsPerYear } = useFormat();
  const { data: progress } = useProgress(city.slug);

  return (
    <Link
      to={generatePath(ROUTES.city, { slug: city.slug })}
      className="block rounded-lg border border-slate-200 bg-white p-6 hover:border-brand"
    >
      <CityMapImage city={city} />
      <div className="mt-4 flex min-h-7 items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{city.name}</h2>
        {progress && (
          <span className="text-sm">
            <TrackBadge onTrack={progress.onTrack} />
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        {t('city.summary', {
          baseline: tonsPerYear(city.baselineEmissions),
          year: city.targetYear,
        })}
      </p>
    </Link>
  );
}
