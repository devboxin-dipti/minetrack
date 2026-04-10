import { Outlet, Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { hi } from '../i18n/hi';
import { authService } from '../services/authService';

export const MainLayout = () => {
  const nav = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <header className="bg-slate-900 text-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <Link to={ROUTES.DASHBOARD} className="font-semibold text-lg">
            {hi.appTitle}
          </Link>
          <nav className="flex flex-wrap gap-4 text-sm">
            <Link to={ROUTES.DASHBOARD} className="hover:underline">
              {hi.dashboard}
            </Link>
            <Link to={ROUTES.USERS} className="hover:underline">
              {hi.users}
            </Link>
            <Link to={ROUTES.MASTERS} className="hover:underline">
              {hi.masters}
            </Link>
            <Link to={ROUTES.REPORTS} className="hover:underline">
              {hi.reports}
            </Link>
            <Link to={ROUTES.SETTINGS} className="hover:underline">
              {hi.settings}
            </Link>
            <button
              type="button"
              className="hover:underline text-amber-300"
              onClick={async () => {
                await authService.logout();
                nav(ROUTES.LOGIN, { replace: true });
              }}
            >
              {hi.logout}
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        Minetrack Admin
      </footer>
    </div>
  );
};
