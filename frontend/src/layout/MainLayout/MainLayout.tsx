import { Outlet } from 'react-router';
import { Header } from '@/components/shared/Header';

export function MainLayout() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Outlet />
      </main>
    </>
  );
}
