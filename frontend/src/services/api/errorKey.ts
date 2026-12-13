import type en from '@/i18n/locales/en/translation.json';
import { i18n } from '@/i18n';
import { ApiError } from './apiClient';

type ErrorKey = `errors.${keyof (typeof en)['errors']}`;

/** The translation key that explains a failed request. */
export function errorKey(error: Error): ErrorKey {
  if (!(error instanceof ApiError)) return 'errors.NETWORK';

  const { code } = (error.body || {}) as { code?: unknown };
  // The API sends a code for every error that a person can act on.
  if (typeof code === 'string' && i18n.exists(`errors.${code}`)) {
    return `errors.${code}` as ErrorKey;
  }
  if (error.status === 401) return 'errors.SESSION_EXPIRED';
  if (error.status === 404) return 'errors.NOT_FOUND';
  return 'errors.UNEXPECTED';
}
