import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { EXPENSE_CATEGORY_MAP } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

export function ExpenseCategoryBreakdown({ categories = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-graphite">Despesas por categoria</h3>
          <p className="text-xs text-graphite-500">Para onde foi seu dinheiro no período</p>
        </div>
        <Link
          to="/despesas"
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-graphite hover:text-brand-active transition-colors"
        >
          Ver todas <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="flex flex-1 min-h-[180px] items-center justify-center rounded-xl bg-canvas/70 px-4 text-center text-sm text-graphite-500">
          Nenhuma despesa registrada neste período.
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((item) => {
            const meta = EXPENSE_CATEGORY_MAP[item.category] || EXPENSE_CATEGORY_MAP.outros;
            const Icon = meta.icon;
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-canvas text-graphite">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="truncate font-medium text-graphite">{meta.label}</span>
                  </div>
                  <div className="text-right tabular-nums-money shrink-0">
                    <span className="font-semibold text-graphite">
                      {formatCurrency(item.amount)}
                    </span>
                    <span className="ml-2 text-xs text-graphite-500">{item.percentage}%</span>
                  </div>
                </div>
                <ProgressBar value={item.percentage} tone="dark" height="h-1.5" />
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
