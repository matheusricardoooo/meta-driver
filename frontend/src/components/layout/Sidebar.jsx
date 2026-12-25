import { NavLink } from 'react-router-dom';
import {
  CalendarCheck2,
  Car,
  History,
  LayoutDashboard,
  LogOut,
  Receipt,
  Target,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { MetaDriverLogo } from '../brand/MetaDriverLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: LayoutDashboard, end: true },
  { to: '/corridas', label: 'Dias e Corridas', icon: Car },
  { to: '/despesas', label: 'Despesas', icon: Receipt },
  { to: '/metas', label: 'Metas', icon: Target },
  { to: '/historico', label: 'Histórico', icon: History },
  { to: '/compromissos', label: 'Compromissos', icon: CalendarCheck2 },
  { to: '/perfil', label: 'Perfil', icon: User },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-graphite text-white border-r border-white/5">
      <div className="flex h-20 items-center px-6 border-b border-white/10">
        <MetaDriverLogo variant="dark" size="md" />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5 overflow-y-auto" aria-label="Menu principal">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand text-graphite font-semibold shadow-sm'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-graphite">
            {(user?.full_name || 'M').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
            <p className="truncate text-xs text-white/60">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
