import { useTranslation } from 'react-i18next';
import type { ValidationKey } from '@/utils/formRules';

/** Translates the message of a form error made with the rules in `formRules`. */
export function useValidationMessage() {
  const { t } = useTranslation();
  return (error?: { message?: string }) =>
    error?.message
      ? t(`validation.${error.message as ValidationKey}`)
      : undefined;
}
