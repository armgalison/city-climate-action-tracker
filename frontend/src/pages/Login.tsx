import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/constants/routes.constants';
import { LoginForm, useSession } from '@/features/auth';

export function Login() {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { state } = useLocation() as { state: { from?: string } | null };

  // Also runs right after a successful login, which sets the session.
  if (session)
    return <Navigate to={state?.from ?? ROUTES.adminCities} replace />;

  return (
    <div className="mx-auto max-w-sm">
      <title>{`${t('login.title')} · ${t('appName')}`}</title>
      <h1 className="mb-6 text-3xl font-semibold">{t('login.title')}</h1>
      <Card>
        <LoginForm />
      </Card>
    </div>
  );
}
