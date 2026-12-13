import { z } from 'zod';
import type en from '@/i18n/locales/en/translation.json';

/** Form schemas use these names as messages, and the forms translate them. */
export type ValidationKey = keyof (typeof en)['validation'];

const message = (key: ValidationKey) => key;

export const requiredText = (maxLength: number) =>
  z
    .string()
    .trim()
    .min(1, message('required'))
    .max(maxLength, message('tooLong'));

// The limits match the API.
export const tons = z
  .number(message('required'))
  .int(message('wholeNumber'))
  .min(1, message('positive'))
  .max(2_000_000_000, message('tooLarge'));

export const year = z
  .number(message('required'))
  .int(message('year'))
  .min(1990, message('year'))
  .max(2100, message('year'));

/** For `register`: an empty number input is a missing value, not zero. */
export const asNumber = {
  setValueAs: (value: unknown) =>
    value === '' || value === null || value === undefined
      ? undefined
      : Number(value),
};
