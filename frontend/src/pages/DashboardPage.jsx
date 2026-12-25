import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  Plus,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { ActiveGoalsWidget } from '../components/dashboard/ActiveGoalsWidget';
import { EarningsChart } from '../components/dashboard/EarningsChart';
import { ExpenseCategoryBreakdown } from '../components/dashboard/ExpenseCategoryBreakdown';
import { NetProfitHero } from '../components/dashboard/NetProfitHero';
import { UpcomingCommitmentsWidget } from '../components/dashboard/UpcomingCommitmentsWidget';
import { ExpenseModal } from '../components/forms/ExpenseModal';
import { GoalWizardModal } from '../components/forms/GoalWizardModal';
import { WorkDayModal } from '../components/forms/WorkDayModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/ui/StatCard';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { expenseService } from '../services/expenseService';
import { goalService } from '../services/goalService';
import { workDayService } from '../services/workDayService';
import { formatCurrency, formatPercent } from '../utils/formatters';

const PERIODS = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'last7', label: '7 dias' },
  { value: 'last30', label: '30 dias' },
];

function VariationBadge({ value }) {
  const num = Number(value || 0);
  const positive = num >= 0;
  return (
    <Badge variant={positive ? 'success' : 'danger'}>
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {formatPercent(num)}
    </Badge>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [workDayOpen, setWorkDayOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const response = await dashboardService.getSummary(period);
      setData(response);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar o dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [period, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateWorkDay = async (payload) => {
    await workDayService.create(payload);
    showToast('Dia de corrida registrado com sucesso!');
    loadDashboard();
  };

  const handleCreateExpense = async (payload) => {
    await expenseService.create(payload);
    showToast('Despesa registrada com sucesso!');
    loadDashboard();
  };

  const handleCreateGoal = async (payload) => {
    await goalService.create(payload);
    showToast('Nova meta financeira criada!');
    loadDashboard();
  };

  const firstName = (user?.full_name || 'Motorista').split(' ')[0];

  return (
    <div className="space-y-6">
      {/* Topo com saudação e ações rápidas */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-graphite">
            Olá, {firstName}
          </h1>
          <p className="mt-0.5 text-sm text-graphite-500">
            Resumo do seu negócio financeiro e evolução das metas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button onClick={() => setWorkDayOpen(true)}>
            <Plus className="h-4 w-4" />
            Registrar dia
          </Button>
          <Button variant="dark" onClick={() => setExpenseOpen(true)}>
            <Receipt className="h-4 w-4 text-brand" />
            Nova despesa
          </Button>
        </div>
      </div>

      {/* Filtro de período */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="inline-flex rounded-xl bg-white p-1 border border-gray-200/80 shadow-sm">
          {PERIODS.map((opt) => {
            const active = period === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPeriod(opt.value)}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? 'bg-graphite text-white shadow-sm'
                    : 'text-graphite-600 hover:text-graphite'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {data?.range && (
          <span className="text-xs font-medium text-graphite-500">
            Período: {data.period_label}
          </span>
        )}
      </div>

      {loading && !data ? (
        <div className="space-y-4">
          <div className="h-48 rounded-card bg-graphite/10 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-card bg-white animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* 1. PRIORIDADE VISUAL: LUCRO LÍQUIDO */}
          <NetProfitHero kpis={data?.kpis} periodLabel={data?.period_label || 'Semana atual'} />

          {/* 2. FATURAMENTO SEMANAL, MENSAL, DESPESAS E DIAS TRABALHADOS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Faturamento semanal"
              value={formatCurrency(data?.weekly?.gross_earnings)}
              icon={TrendingUp}
              badge={<VariationBadge value={data?.weekly?.earnings_variation_percent} />}
              sublabel="vs semana anterior"
            />

            <StatCard
              label="Faturamento mensal"
              value={formatCurrency(data?.monthly?.gross_earnings)}
              icon={Calendar}
              badge={<VariationBadge value={data?.monthly?.earnings_variation_percent} />}
              sublabel="vs mês anterior"
            />

            <StatCard
              label={`Despesas (${data?.period_label?.toLowerCase() || 'período'})`}
              value={formatCurrency(data?.kpis?.total_expenses)}
              icon={Receipt}
              tone="negative"
              sublabel={`${formatCurrency(
                data?.kpis?.days_worked
                  ? (data?.kpis?.total_expenses || 0) / data.kpis.days_worked
                  : 0
              )} em média/dia`}
            />

            <StatCard
              label="Dias trabalhados"
              value={String(data?.kpis?.days_worked ?? 0)}
              icon={CalendarDays}
              sublabel={`Mês atual: ${data?.monthly?.days_worked ?? 0} dias`}
            />
          </div>

          {/* 3. GRÁFICOS E CATEGORIAS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8">
              <EarningsChart series={data?.daily_series || []} period={period} />
            </div>
            <div className="lg:col-span-4">
              <ExpenseCategoryBreakdown categories={data?.expenses_by_category || []} />
            </div>
          </div>

          {/* 4. METAS E COMPROMISSOS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ActiveGoalsWidget
              goals={data?.active_goals || []}
              onCreateGoal={() => setGoalOpen(true)}
            />
            <UpcomingCommitmentsWidget
              commitments={data?.upcoming_commitments || []}
              summary={data?.commitments_summary}
            />
          </div>
        </>
      )}

      <WorkDayModal
        isOpen={workDayOpen}
        onClose={() => setWorkDayOpen(false)}
        onSubmit={handleCreateWorkDay}
      />

      <ExpenseModal
        isOpen={expenseOpen}
        onClose={() => setExpenseOpen(false)}
        onSubmit={handleCreateExpense}
      />

      <GoalWizardModal
        isOpen={goalOpen}
        onClose={() => setGoalOpen(false)}
        onSubmit={handleCreateGoal}
      />
    </div>
  );
}
