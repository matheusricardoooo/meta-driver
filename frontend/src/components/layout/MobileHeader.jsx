import { Link } from 'react-router-dom';
import { CalendarCheck2, Car } from 'lucide-react';
import { MetaDriverLogo } from '../brand/MetaDriverLogo';

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200/80 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
      <Link to="/" aria-label="Ir para o início">
        <MetaDriverLogo variant="light" size="sm" />
      </Link>

      <div className="flex items-center gap-2">
        <Link
          to="/corridas"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-graphite hover:bg-brand-hover transition-colors"
        >
          <Car className="h-3.5 w-3.5" />
          Corridas
        </Link>
        <Link
          to="/compromissos"
          className="inline-flex items-center gap-1.5 rounded-xl bg-canvas px-3 py-2 text-xs font-medium text-graphite hover:bg-gray-200/80 transition-colors"
          aria-label="Compromissos financeiros"
        >
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Contas
        </Link>
      </div>
    </header>
  );
}
