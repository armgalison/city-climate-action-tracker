import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useValidationMessage } from '@/hooks/useValidationMessage';
import { asNumber, requiredText, tons, year } from '@/utils/formRules';
import { useSaveClimateAction } from '../../hooks/useClimateActions';
import {
  type ActionDraft,
  type ClimateAction,
  SECTORS,
  STATUSES,
} from '../../types/climateAction.types';

const schema = z
  .object({
    title: requiredText(200),
    sector: z.enum(SECTORS, 'required'),
    annualReduction: tons,
    status: z.enum(STATUSES, 'required'),
    startYear: year,
  })
  .refine(
    ({ status, startYear }) =>
      status !== 'completed' || startYear <= new Date().getUTCFullYear(),
    { path: ['startYear'], message: 'completedInFuture' },
  );

type ActionFormProps = {
  citySlug: string;
  /** The action to edit. */
  action?: ClimateAction;
  /** Starting values for a new action. The form points out the null ones. */
  draft?: ActionDraft;
  onSaved: () => void;
  onCancel: () => void;
};

export function ActionForm({
  citySlug,
  action,
  draft,
  onSaved,
  onCancel,
}: ActionFormProps) {
  const { t } = useTranslation();
  const message = useValidationMessage();
  const save = useSaveClimateAction(citySlug, action?.id);
  const initial = action ?? draft;
  const { register, handleSubmit, formState, control } = useForm<
    z.infer<typeof schema>
  >({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? '',
      sector: initial?.sector ?? undefined,
      annualReduction: initial?.annualReduction ?? undefined,
      status: initial?.status ?? undefined,
      startYear: initial?.startYear ?? undefined,
    },
  });
  const values = useWatch({ control });

  const fieldState = (name: keyof ActionDraft) => ({
    error: message(formState.errors[name]),
    warning:
      draft?.[name] === null && !values[name]
        ? t('import.notInText')
        : undefined,
  });

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((input) =>
          save.mutate(input, { onSuccess: onSaved }),
        )(event)
      }
      className="space-y-4"
    >
      <Field label={t('action.title')} {...fieldState('title')}>
        {(field) => <input {...field} {...register('title')} />}
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label={t('action.sector')} {...fieldState('sector')}>
          {(field) => (
            <select {...field} {...register('sector')}>
              <option value="">{t('common.choose')}</option>
              {SECTORS.map((sector) => (
                <option key={sector} value={sector}>
                  {t(`sector.${sector}`)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={t('action.status')} {...fieldState('status')}>
          {(field) => (
            <select {...field} {...register('status')}>
              <option value="">{t('common.choose')}</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field
          label={t('action.annualReductionWithUnit')}
          {...fieldState('annualReduction')}
        >
          {(field) => (
            <input
              type="number"
              {...field}
              {...register('annualReduction', asNumber)}
            />
          )}
        </Field>
        <Field label={t('action.startYear')} {...fieldState('startYear')}>
          {(field) => (
            <input
              type="number"
              {...field}
              {...register('startYear', asNumber)}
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
