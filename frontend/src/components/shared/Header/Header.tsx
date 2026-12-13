import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { ROUTES } from '@/constants/routes.constants';

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to={ROUTES.home} className="font-semibold text-brand">
          {t('appName')}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
