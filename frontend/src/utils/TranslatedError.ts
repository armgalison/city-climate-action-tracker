import type en from '@/i18n/locales/en/translation.json';

export type ErrorKey = `errors.${keyof (typeof en)['errors']}`;

/** An error from the app itself that already knows how to explain itself. */
export class TranslatedError extends Error {
  readonly key: ErrorKey;

  constructor(key: ErrorKey, options?: ErrorOptions) {
    super(key, options);
    this.name = 'TranslatedError';
    this.key = key;
  }
}
