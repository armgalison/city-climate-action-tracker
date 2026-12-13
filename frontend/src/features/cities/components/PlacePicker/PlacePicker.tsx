import { useMutation } from '@tanstack/react-query';
import { GeoJson, GeoJsonFeature, Map, ZoomControl } from 'pigeon-maps';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { placesService } from '../../services/placesService';
import type { MapSelection, Place } from '../../types/place.types';
import { fitPlace, MAP_SIZE } from '../../utils/mercator';
import { OUTLINE, tileUrl } from '../../utils/renderMapImage';

type PlacePickerProps = {
  selection: MapSelection | undefined;
  /** A place was chosen from the results. */
  onSelect: (selection: MapSelection) => void;
  /** The admin moved or zoomed the map. */
  onMove: (selection: MapSelection) => void;
};

/**
 * Finds a city in OpenStreetMap and frames its map. It searches only on request:
 * the usage policy of the search forbids searching while the person types.
 */
export function PlacePicker({ selection, onSelect, onMove }: PlacePickerProps) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const search = useMutation({
    mutationFn: () =>
      placesService.search(query.trim(), i18n.resolvedLanguage ?? 'en'),
  });
  const canSearch = query.trim().length >= 2 && !search.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-2">
        <div className="grow">
          <Field label={t('map.search')}>
            {(control) => (
              <input
                type="search"
                maxLength={120}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                // Enter searches here. It must not submit the city form.
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  if (canSearch) search.mutate();
                }}
                {...control}
              />
            )}
          </Field>
        </div>
        <Button
          variant="secondary"
          disabled={!canSearch}
          onClick={() => search.mutate()}
        >
          {search.isPending ? t('map.searching') : t('map.find')}
        </Button>
      </div>
      <ErrorAlert error={search.error} />
      {search.data?.length === 0 && (
        <output className="block text-sm text-ink-muted">
          {t('map.noResults')}
        </output>
      )}
      {search.data && search.data.length > 0 && (
        <Results
          places={search.data}
          selectedId={selection?.place.id}
          onSelect={(place) => onSelect({ place, view: fitPlace(place) })}
        />
      )}
      {selection && (
        <div>
          <div className="overflow-hidden rounded-md" style={MAP_SIZE}>
            <Map
              {...MAP_SIZE}
              center={selection.view.center}
              zoom={selection.view.zoom}
              maxZoom={18}
              provider={tileUrl}
              // The saved image has this resolution.
              dprs={[1]}
              metaWheelZoom
              metaWheelZoomWarning={t('map.wheelZoom')}
              attributionPrefix={false}
              onBoundsChanged={({ center, zoom, initial }) => {
                if (!initial) {
                  onMove({ place: selection.place, view: { center, zoom } });
                }
              }}
            >
              <GeoJson
                svgAttributes={{
                  fill: OUTLINE.fill,
                  stroke: OUTLINE.stroke,
                  strokeWidth: String(OUTLINE.width),
                }}
              >
                <GeoJsonFeature
                  feature={{
                    type: 'Feature',
                    geometry: {
                      type: 'MultiPolygon',
                      coordinates: selection.place.boundary,
                    },
                  }}
                />
              </GeoJson>
              <ZoomControl />
            </Map>
          </div>
          <p className="mt-2 text-sm text-ink-muted">{t('map.frame')}</p>
        </div>
      )}
    </div>
  );
}

type ResultsProps = {
  places: Place[];
  selectedId: string | undefined;
  onSelect: (place: Place) => void;
};

function Results({ places, selectedId, onSelect }: ResultsProps) {
  const { t } = useTranslation();

  return (
    <fieldset>
      <legend className="text-sm font-medium">{t('map.choose')}</legend>
      <div className="mt-1 space-y-1">
        {places.map((place) => (
          <label key={place.id} className="flex gap-2 text-sm">
            <input
              type="radio"
              name="place"
              checked={place.id === selectedId}
              onChange={() => onSelect(place)}
            />
            {place.displayName}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
