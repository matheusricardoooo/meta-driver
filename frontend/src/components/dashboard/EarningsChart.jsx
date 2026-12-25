import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateBR,
  formatShortDate,
  formatWeekdayShort,
} from '../../utils/formatters';
import { Card } from '../ui/Card';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="rounded-xl bg-graphite px-3.5 py-2.5 text-xs text-white shadow-lg border border-white/10">
      <p className="font-semibold text-white/90 mb-1.5">{formatDateBR(row.date)}</p>
      <div className="space-y-1 tabular-nums-money">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-white/75">
            <span className="h-2 w-2 rounded-full bg-brand" /> Faturamento
          </span>
          <span className="font-semibold text-white">{formatCurrency(row.gross_earnings)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-white/75">
            <span className="h-2 w-2 rounded-full bg-graphite-400" /> Despesas
          </span>
          <span className="font-semibold text-red-300">{formatCurrency(row.total_expenses)}</span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-1 mt-1">
          <span className="text-white/80">Lucro líquido</span>
          <span
            className={`font-bold ${
              row.net_profit >= 0 ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {formatCurrency(row.net_profit)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function EarningsChart({ series = [], period }) {
  const showWeekday = period === 'week' || period === 'last7';
  const chartData = series.map((item) => ({
    ...item,
    label: showWeekday ? formatWeekdayShort(item.date) : formatShortDate(item.date),
  }));

  const hasAnyValue = chartData.some((d) => d.gross_earnings > 0 || d.total_expenses > 0);

  return (
    <Card className="h-full flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-graphite">Faturamento por dia</h3>
          <p className="text-xs text-graphite-500">
            Comparativo diário entre total apurado e despesas
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-graphite-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-brand" /> Faturamento
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-graphite" /> Despesas
          </span>
        </div>
      </div>

      {!hasAnyValue ? (
        <div className="flex flex-1 min-h-[240px] items-center justify-center rounded-xl bg-canvas/70 px-4 text-center text-sm text-graphite-500">
          Registre seus dias trabalhados e despesas para visualizar a evolução diária aqui.
        </div>
      ) : (
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#646A77', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCompactCurrency}
                tick={{ fill: '#646A77', fontSize: 11 }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(23, 25, 29, 0.04)' }} />
              <Bar
                dataKey="gross_earnings"
                name="Faturamento"
                fill="#F5B928"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="total_expenses"
                name="Despesas"
                fill="#17191D"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
