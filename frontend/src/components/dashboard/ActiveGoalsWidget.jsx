import { Link } from 'react-router-dom';
import { ChevronRight, Target } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

export function ActiveGoalsWidget({ goals = [], onCreateGoal }) {
  return (
    <Card className="flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-graphite">Metas financeiras</h3>
          <p className="text-xs text-graphite-500">Acompanhe sua evolução em tempo real</p>
        </div>
        <Link
          to="/metas"
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-graphite hover:text-brand-active transition-colors"
        >
          Gerenciar <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-canvas/70 px-4 py-8 text-center">
          <Target className="h-7 w-7 text-graphite-400 mb-2" />
          <p className="text-sm font-medium text-graphite">Nenhuma meta ativa</p>
          <p className="mt-1 text-xs text-graphite-500">
            Defina quanto quer faturar por dia e acompanhe seu progresso.
          </p>
          {onCreateGoal && (
            <button
              type="button"
              onClick={onCreateGoal}
              className="mt-3 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-graphite hover:bg-brand-hover transition-colors"
            >
              Criar primeira meta
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const pct = goal.metrics?.progress_percent || 0;
            const completed = goal.metrics?.is_completed;
            return (
              <div
                key={goal.id}
                className="rounded-xl border border-gray-200/80 bg-canvas/40 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-graphite truncate">{goal.name}</span>
                  <Badge variant={completed ? 'success' : 'brand'}>
                    {Math.round(pct)}%
                  </Badge>
                </div>

                <ProgressBar value={pct} tone={completed ? 'success' : 'brand'} height="h-2" />

                <div className="flex items-center justify-between text-xs text-graphite-500 tabular-nums-money">
                  <span>
                    Alcançado:{' '}
                    <strong className="text-graphite">
                      {formatCurrency(goal.metrics?.achieved_total)}
                    </strong>
                  </span>
                  <span>
                    Meta:{' '}
                    <strong className="text-graphite">
                      {formatCurrency(goal.metrics?.expected_total)}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
