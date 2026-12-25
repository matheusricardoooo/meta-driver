import { ArrowDownRight, ArrowUpRight, Clock, TrendingUp, Wallet } from 'lucide-react';
import { formatCurrency, formatHours, formatPercent } from '../../utils/formatters';
import { Card } from '../ui/Card';

export function NetProfitHero({ kpis, periodLabel }) {
  const netProfit = kpis?.net_profit ?? 0;
  const gross = kpis?.gross_earnings ?? 0;
  const expenses = kpis?.total_expenses ?? 0;
  const variation = kpis?.variations?.net_profit_percent ?? 0;
  const isPositiveVar = variation >= 0;

  return (
    <Card variant="dark" padding="lg" className="relative overflow-hidden">
      {/* Detalhe geométrico sutil em amarelo na borda superior */}
      <div className="absolute inset-x-0 top-0 h-1 bg-brand" />

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
              <Wallet className="h-3.5 w-3.5 text-brand" />
              Lucro líquido • {periodLabel}
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isPositiveVar
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-red-500/15 text-red-300'
              }`}
            >
              {isPositiveVar ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {formatPercent(variation)} vs período anterior
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <h2
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tabular-nums-money ${
                netProfit < 0 ? 'text-red-400' : 'text-white'
              }`}
            >
              {formatCurrency(netProfit)}
            </h2>
          </div>

          <p className="mt-2 text-xs sm:text-sm text-white/65">
            Margem líquida de{' '}
            <strong className="text-brand font-semibold">
              {Number(kpis?.profit_margin_percent || 0).toFixed(1).replace('.', ',')}%
            </strong>{' '}
            após descontar todas as despesas do período.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
          <div className="rounded-xl bg-white/5 px-3.5 py-2.5">
            <span className="text-[11px] uppercase tracking-wider text-white/60">
              Faturamento
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-white tabular-nums-money">
              {formatCurrency(gross)}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 px-3.5 py-2.5">
            <span className="text-[11px] uppercase tracking-wider text-white/60">Despesas</span>
            <p className="mt-1 text-base sm:text-lg font-bold text-red-300 tabular-nums-money">
              - {formatCurrency(expenses)}
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/5 px-3.5 py-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-white/60">
              <Clock className="h-3 w-3 text-brand" /> Média / hora
            </span>
            <p className="mt-1 text-base sm:text-lg font-bold text-brand tabular-nums-money">
              {formatCurrency(kpis?.average_hourly_earnings || 0)}
              <span className="ml-1 text-xs font-normal text-white/60">
                ({formatHours(kpis?.hours_worked || 0)})
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-xs text-white/60">
        <TrendingUp className="h-3.5 w-3.5 text-brand" />
        <span>
          Média diária apurada:{' '}
          <strong className="text-white">
            {formatCurrency(kpis?.average_daily_earnings || 0)}
          </strong>{' '}
          em <strong className="text-white">{kpis?.days_worked || 0}</strong>{' '}
          {kpis?.days_worked === 1 ? 'dia trabalhado' : 'dias trabalhados'}.
        </span>
      </div>
    </Card>
  );
}
