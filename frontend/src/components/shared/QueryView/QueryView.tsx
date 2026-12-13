import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorAlert } from '@/components/shared/ErrorAlert';

type QueryViewProps<T> = {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
};

/** Shows the loading and error states of a query, then its data. */
export function QueryView<T>({ query, children }: QueryViewProps<T>) {
  const { t } = useTranslation();

  if (query.data !== undefined) return children(query.data);
  if (query.error) return <ErrorAlert error={query.error} />;
  return <p className="text-ink-muted">{t('common.loading')}</p>;
}
