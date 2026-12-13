import { useTranslation } from 'react-i18next';
import { Navigate, Outlet, useLocation } from 'react-router';
import { QueryView } from '@/components/shared/QueryView';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes.constants';
import { useLogout, useSession } from '@/features/auth';

/** Sends visitors without a session to the login page, which brings them back. */
export function AdminLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const session = useSession();
  const logout = useLogout();

  return (
    <QueryView query={session}>
      {(data) =>
        data ? (
          <>
            <div className="mb-8 flex items-center justify-end gap-4 text-sm text-ink-muted">
              {data.email}
              <Button variant="secondary" onClick={() => logout.mutate()}>
                {t('admin.signOut')}
              </Button>
            </div>
            <Outlet />
          </>
        ) : (
          <Navigate to={ROUTES.login} replace state={{ from: pathname }} />
        )
      }
    </QueryView>
  );
}
