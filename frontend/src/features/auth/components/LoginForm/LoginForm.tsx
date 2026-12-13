import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useValidationMessage } from '@/hooks/useValidationMessage';
import { useLogin } from '../../hooks/useSession';

const schema = z.object({
  email: z.email('email'),
  password: z.string().min(1, 'required'),
});

export function LoginForm() {
  const { t } = useTranslation();
  const message = useValidationMessage();
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((credentials) => login.mutate(credentials))(event)
      }
      className="space-y-4"
    >
      <Field label={t('login.email')} error={message(formState.errors.email)}>
        {(control) => (
          <input
            type="email"
            autoComplete="username"
            {...control}
            {...register('email')}
          />
        )}
      </Field>
      <Field
        label={t('login.password')}
        error={message(formState.errors.password)}
      >
        {(control) => (
          <input
            type="password"
            autoComplete="current-password"
            {...control}
            {...register('password')}
          />
        )}
      </Field>
      <ErrorAlert error={login.error} />
      <Button type="submit" disabled={login.isPending} className="w-full">
        {t('login.submit')}
      </Button>
    </form>
  );
}
