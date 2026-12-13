import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { ActionForm } from '@/features/climate-actions';
import { useExtractAction } from '../../hooks/useExtractAction';

type ImportActionProps = {
  citySlug: string;
  onSaved: () => void;
  onCancel: () => void;
};

/** Two steps: paste a text, then review the draft. Only the review saves. */
export function ImportAction({
  citySlug,
  onSaved,
  onCancel,
}: ImportActionProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const extract = useExtractAction();

  if (extract.data) {
    return (
      <div className="space-y-4">
        <Alert tone="warning">{t('import.review')}</Alert>
        <blockquote className="max-h-32 overflow-y-auto border-l-4 border-slate-300 pl-4 text-sm whitespace-pre-line text-ink-muted">
          {text}
        </blockquote>
        <ActionForm
          citySlug={citySlug}
          draft={extract.data}
          onSaved={onSaved}
          onCancel={onCancel}
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        extract.mutate(text);
      }}
      className="space-y-4"
    >
      <Field label={t('import.text')}>
        {(control) => (
          <textarea
            rows={8}
            maxLength={10_000}
            placeholder={t('import.placeholder')}
            value={text}
            onChange={(event) => setText(event.target.value)}
            {...control}
          />
        )}
      </Field>
      <ErrorAlert error={extract.error} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={!text.trim() || extract.isPending}>
          {extract.isPending ? t('import.extracting') : t('import.extract')}
        </Button>
      </div>
    </form>
  );
}
