import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/Alert';
import { errorKey } from '@/services/api/errorKey';

/** Explains a failed request in the visitor's language. Renders nothing without an error. */
export function ErrorAlert({ error }: { error: Error | null }) {
  const { t } = useTranslation();
  return error && <Alert tone="error">{t(errorKey(error))}</Alert>;
}
