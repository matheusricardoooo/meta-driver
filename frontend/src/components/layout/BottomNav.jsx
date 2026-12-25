import { NavLink } from 'react-router-dom';
import { History, LayoutDashboard, Receipt, Target, User } from 'lucide-react';

const MOBILE_NAV = [
  { to: '/', label: 'Início', icon: LayoutDashboard, end: true },
  { to: '/historico', label: 'Histórico', icon: History },
  { to: '/metas', label: 'Metas', icon: Target },
  { to: '/despesas', label: 'Despesas', icon: Receipt },
  { to: '/perfil', label: 'Perfil', icon: User },
];

export function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-30 border-t border-gray-200 bg-white/95 backdrop-blur-md lg:hidden safe-bottom"
      aria-label="Navegação inferior"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-2 pt-1.5 pb-1">
        {MOBILE_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-graphite font-semibold' : 'text-graphite-500 hover:text-graphite'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-brand text-graphite' : 'bg-transparent'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
