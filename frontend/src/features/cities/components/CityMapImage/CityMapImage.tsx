import { useTranslation } from 'react-i18next';
import type { City } from '../../types/city.types';
import { MAP_SIZE } from '../../utils/mercator';

/** The saved map of a city, or a placeholder of the same shape. */
export function CityMapImage({ city }: { city: City }) {
  const { t } = useTranslation();

  if (!city.mapVersion) {
    return (
      <div className="flex aspect-2/1 w-full items-center justify-center rounded-md bg-slate-100 text-sm text-ink-muted">
        {t('map.none')}
      </div>
    );
  }
  return (
    <img
      // The version changes with the image, so browsers can keep it forever.
      src={`/api/cities/${city.slug}/map?v=${city.mapVersion}`}
      alt={t('map.alt', { name: city.name })}
      width={MAP_SIZE.width}
      height={MAP_SIZE.height}
      loading="lazy"
      className="aspect-2/1 h-auto w-full rounded-md bg-slate-100"
    />
  );
}
