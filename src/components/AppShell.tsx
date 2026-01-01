import { NavLink, Outlet } from 'react-router-dom';
import { ToastHost } from './ToastHost';

const navItems = [
  { to: '/today', label: 'Today' },
  { to: '/logs', label: 'Logs' },
  { to: '/review', label: 'Review' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/data', label: 'Data' },
  { to: '/settings', label: 'Settings' },
];

export function AppShell() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="text-lg font-semibold">LogOps</div>
          <div className="text-sm text-slate-500">Local-first worklog</div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-6xl gap-6 px-4 py-6">
        <aside className="w-48 shrink-0">
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'rounded-md px-3 py-2 text-sm font-medium',
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
