import { BookOpen, CalendarDays, Crosshair, Database, LayoutDashboard, Users, Video } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Logo } from './Logo';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/board', label: 'Tactical Board', icon: Crosshair },
  { to: '/tactics', label: 'Tactics', icon: BookOpen },
  { to: '/lineups', label: 'Lineups', icon: Video },
  { to: '/training', label: 'Training', icon: CalendarDays },
  { to: '/roster', label: 'Roster', icon: Users },
];

function NavItem({ to, label, icon: Icon, end }: { to: string; label: string; icon: typeof Users; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? 'bg-brand/10 text-brand-soft' : 'text-zinc-400 hover:bg-panel2 hover:text-zinc-100'}`
      }
    >
      <Icon size={18} />
      {label}
    </NavLink>
  );
}

export function Layout() {
  return (
    <div className="flex h-screen">
      <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-panel px-3 py-5">
        <div className="mb-7 px-2"><Logo /></div>
        <nav className="flex flex-col gap-1">{NAV.map((n) => <NavItem key={n.to} {...n} />)}</nav>
        <div className="mt-auto border-t border-line pt-3">
          <NavItem to="/data" label="Дані та бекап" icon={Database} />
        </div>
      </aside>
      <main className="h-screen min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

/** Стандартна обгортка сторінки (відступи та максимальна ширина) */
export const Page = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-[1500px] px-8 py-7">{children}</div>;
