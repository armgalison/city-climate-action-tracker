import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useValidationMessage } from '@/hooks/useValidationMessage';
import { asNumber, requiredText, tons, year } from '@/utils/formRules';
import { useSaveCity } from '../../hooks/useCities';
import type { City } from '../../types/city.types';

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
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>(
    {
      resolver: zodResolver(schema),
      defaultValues: {
        name: city?.name ?? '',
        baselineEmissions: city?.baselineEmissions,
        targetYear: city?.targetYear,
      },
    },
  );

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((values) =>
          save.mutate(values, { onSuccess: onSaved }),
        )(event)
      }
      className="space-y-4"
    >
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
