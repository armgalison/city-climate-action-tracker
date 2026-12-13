import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { useValidationMessage } from '@/hooks/useValidationMessage';
import { asNumber, requiredText, tons, year } from '@/utils/formRules';
import { useSaveCity } from '../../hooks/useCities';
import type { City } from '../../types/city.types';
import type { MapSelection } from '../../types/place.types';
import { CityMapImage } from '../CityMapImage/CityMapImage';
import { PlacePicker } from '../PlacePicker/PlacePicker';

const schema = z.object({
  name: requiredText(120),
  baselineEmissions: tons,
  targetYear: year.refine(
    (value) => value > new Date().getUTCFullYear(),
    'futureYear',
  ),
});

type CityFormProps = {
  /** The city to edit. Without it, the form creates one. */
  city?: City;
  onSaved: (city: City) => void;
  onCancel: () => void;
};

export function CityForm({ city, onSaved, onCancel }: CityFormProps) {
  const { t } = useTranslation();
  const message = useValidationMessage();
  const save = useSaveCity(city?.slug);
  const [map, setMap] = useState<MapSelection>();
  const { register, handleSubmit, formState, setValue } = useForm<
    z.infer<typeof schema>
  >({
    resolver: zodResolver(schema),
    defaultValues: {
      name: city?.name ?? '',
      baselineEmissions: city?.baselineEmissions,
      targetYear: city?.targetYear,
    },
  });

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((values) =>
          save.mutate({ city: values, map }, { onSuccess: onSaved }),
        )(event)
      }
      className="space-y-4"
    >
      <Card title={t('map.title')} hint={t('map.hint')}>
        <div className="max-w-[640px] space-y-4">
          {city?.mapVersion && !map && <CityMapImage city={city} />}
          <PlacePicker
            selection={map}
            onMove={setMap}
            onSelect={(selection) => {
              setMap(selection);
              // An existing city keeps the name it was given.
              if (!city) {
                setValue('name', selection.place.name, {
                  shouldValidate: true,
                });
              }
            }}
          />
        </div>
      </Card>
      <Card title={t('city.details')}>
        <div className="max-w-[640px] space-y-4">
          <Field label={t('city.name')} error={message(formState.errors.name)}>
            {(control) => <input {...control} {...register('name')} />}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label={t('city.baselineEmissionsWithUnit')}
              error={message(formState.errors.baselineEmissions)}
            >
              {(control) => (
                <input
                  type="number"
                  {...control}
                  {...register('baselineEmissions', asNumber)}
                />
              )}
            </Field>
            <Field
              label={t('city.targetYear')}
              error={message(formState.errors.targetYear)}
            >
              {(control) => (
                <input
                  type="number"
                  {...control}
                  {...register('targetYear', asNumber)}
                />
              )}
            </Field>
          </div>
        </div>
      </Card>
      <ErrorAlert error={save.error} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {t('common.save')}
        </Button>
      </div>
    </form>
  );
}
