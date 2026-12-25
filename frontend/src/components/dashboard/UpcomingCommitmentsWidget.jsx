import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarCheck2, ChevronRight, Clock } from 'lucide-react';
import { formatCurrency, formatDateBR } from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export function UpcomingCommitmentsWidget({ commitments = [], summary }) {
  return (
    <Card className="flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-graphite">Próximos compromissos</h3>
          <p className="text-xs text-graphite-500">Contas, faturas e parcelas pendentes</p>
        </div>
        <Link
          to="/compromissos"
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-graphite hover:text-brand-active transition-colors"
        >
          Ver todos <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {summary?.overdue_count > 0 && (
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200/70 px-3 py-2 text-xs font-medium text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Você possui {summary.overdue_count}{' '}
            {summary.overdue_count === 1 ? 'conta atrasada' : 'contas atrasadas'} (
            {formatCurrency(summary.total_overdue)}).
          </span>
        </div>
      )}

      {commitments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-canvas/70 px-4 py-8 text-center">
          <CalendarCheck2 className="h-7 w-7 text-graphite-400 mb-2" />
          <p className="text-sm font-medium text-graphite">Tudo em dia!</p>
          <p className="mt-1 text-xs text-graphite-500">
            Nenhum compromisso financeiro pendente no momento.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {commitments.map((item) => {
            const isOverdue = item.computed_status === 'overdue';
            const isDueSoon = item.is_due_soon;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-graphite">
                    {item.description}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-graphite-500">
                    <Clock className="h-3 w-3" />
                    <span>Vence em {formatDateBR(item.due_date)}</span>
                    {isOverdue && <Badge variant="danger">Atrasado</Badge>}
                    {!isOverdue && isDueSoon && <Badge variant="warning">Vence logo</Badge>}
                  </div>
                </div>
                <span className="shrink-0 text-sm font-bold text-graphite tabular-nums-money">
                  {formatCurrency(item.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
