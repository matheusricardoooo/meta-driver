import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  History,
  Receipt,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { StatCard } from '../components/ui/StatCard';
import { EXPENSE_CATEGORY_MAP } from '../constants/categories';
import { useToast } from '../contexts/ToastContext';
import { workDayService } from '../services/workDayService';
import {
  formatCurrency,
  formatDateBR,
  formatHours,
  getMonthBoundsISO,
  getWeekBoundsISO,
} from '../utils/formatters';

export function HistoryPage() {
  const { showToast } = useToast();
  const [filterMode, setFilterMode] = useState('month'); // 'week' | 'month' | 'custom'
  const defaultMonth = getMonthBoundsISO();
  const [customStart, setCustomStart] = useState(defaultMonth.startDate);
  const [customEnd, setCustomEnd] = useState(defaultMonth.endDate);

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      let range = getMonthBoundsISO();
      if (filterMode === 'week') {
        range = getWeekBoundsISO();
      } else if (filterMode === 'custom') {
        range = { startDate: customStart, endDate: customEnd };
      }

      const res = await workDayService.list(range);
      setItems(res.items || []);
      setSummary(res.summary || null);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar histórico.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterMode, customStart, customEnd, showToast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
          Histórico de Trabalho
        </h1>
        <p className="mt-0.5 text-sm text-graphite-500">
          Consulte todos os dias rodados, despesas associadas e resultado líquido por período.
        </p>
      </div>

      {/* Filtros de período */}
      <Card padding="sm" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-canvas p-1">
            {[
              { value: 'week', label: 'Semana' },
              { value: 'month', label: 'Mês' },
              { value: 'custom', label: 'Período personalizado' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilterMode(opt.value)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  filterMode === opt.value
                    ? 'bg-graphite text-white shadow-sm'
                    : 'text-graphite-600 hover:text-graphite'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-graphite-500">
            {summary?.days_count || 0} {summary?.days_count === 1 ? 'dia encontrado' : 'dias encontrados'}
          </span>
        </div>

        {filterMode === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Input
              label="Data inicial"
              type="date"
              leftIcon={Calendar}
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
            />
            <Input
              label="Data final"
              type="date"
              leftIcon={Calendar}
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
            />
          </div>
        )}
      </Card>

      {/* Totalizadores do período */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Lucro líquido"
          value={formatCurrency(summary?.net_profit)}
          icon={Wallet}
          tone={(summary?.net_profit || 0) >= 0 ? 'positive' : 'negative'}
        />
        <StatCard
          label="Faturamento"
          value={formatCurrency(summary?.gross_earnings)}
          icon={TrendingUp}
        />
        <StatCard
          label="Despesas"
          value={formatCurrency(summary?.total_expenses)}
          icon={Receipt}
          tone="negative"
        />
        <StatCard
          label="Horas rodadas"
          value={formatHours(summary?.hours_worked)}
          icon={Clock}
          sublabel={`${summary?.days_count || 0} dias`}
        />
      </div>

      {/* Lista de dias trabalhados */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-card bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nenhum registro neste período"
          description="Ajuste o filtro de datas ou registre seus dias de corrida para montar seu histórico."
        />
      ) : (
        <div className="space-y-3">
          {items.map((day) => {
            const expanded = expandedId === day.id;
            const expenseCount = day.expenses?.length || 0;

            return (
              <Card key={day.id} padding="none" className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : day.id)}
                  className="w-full px-4 py-4 sm:px-6 text-left hover:bg-canvas/40 transition-colors"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-graphite text-white">
                        <span className="text-sm font-extrabold leading-none">
                          {day.work_date.split('-')[2]}
                        </span>
                        <span className="text-[10px] text-brand font-semibold">
                          /{day.work_date.split('-')[1]}
                        </span>
                      </div>

                      <div>
                        <p className="text-sm sm:text-base font-bold text-graphite">
                          {formatDateBR(day.work_date)}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-graphite-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {formatHours(day.hours_worked)}
                          </span>
                          <span>•</span>
                          <span>
                            {expenseCount}{' '}
                            {expenseCount === 1 ? 'despesa lançada' : 'despesas lançadas'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="grid grid-cols-3 gap-4 text-right tabular-nums-money">
                        <div>
                          <p className="text-[11px] text-graphite-500">Faturado</p>
                          <p className="text-sm font-bold text-graphite">
                            {formatCurrency(day.gross_earnings)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-graphite-500">Despesas</p>
                          <p className="text-sm font-semibold text-red-600">
                            -{formatCurrency(day.total_expenses)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-graphite-500">Líquido</p>
                          <p
                            className={`text-sm font-extrabold ${
                              day.net_profit >= 0 ? 'text-emerald-600' : 'text-red-600'
                            }`}
                          >
                            {formatCurrency(day.net_profit)}
                          </p>
                        </div>
                      </div>

                      {expanded ? (
                        <ChevronUp className="h-5 w-5 text-graphite-400 shrink-0" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-graphite-400 shrink-0" />
                      )}
                    </div>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-gray-100 bg-canvas/50 px-4 py-4 sm:px-6 space-y-3">
                    {day.notes && (
                      <div className="rounded-xl bg-white p-3 text-xs text-graphite-600 border border-gray-200/70">
                        <strong className="text-graphite">Observações:</strong> {day.notes}
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-graphite-500 mb-2">
                        Despesas relacionadas ao dia
                      </p>

                      {expenseCount === 0 ? (
                        <p className="text-xs text-graphite-500">
                          Nenhuma despesa vinculada a este dia.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {day.expenses.map((exp) => {
                            const cat =
                              EXPENSE_CATEGORY_MAP[exp.category] || EXPENSE_CATEGORY_MAP.outros;
                            const Icon = cat.icon;
                            return (
                              <div
                                key={exp.id}
                                className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 border border-gray-200/60 text-sm"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <Icon className="h-4 w-4 text-graphite-500 shrink-0" />
                                  <span className="truncate font-medium text-graphite">
                                    {exp.description}
                                  </span>
                                  <Badge variant="neutral">{cat.label}</Badge>
                                </div>
                                <span className="font-bold text-red-600 tabular-nums-money shrink-0 ml-2">
                                  -{formatCurrency(exp.amount)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
