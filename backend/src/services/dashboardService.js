import { AppError } from '../middlewares/errorHandler.js';
import {
  addDays,
  enumerateDates,
  getMonthRange,
  getPreviousRange,
  getTodayISO,
  getWeekRange,
} from '../utils/dateUtils.js';
import { listCommitments } from './commitmentService.js';
import { listGoals } from './goalService.js';

function calcVariationPercent(current, previous) {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(1));
}

function summarizeRange(workDays, expenses, startDate, endDate) {
  const rangeDays = workDays.filter(
    (d) => d.work_date >= startDate && d.work_date <= endDate
  );
  const rangeExpenses = expenses.filter(
    (e) => e.expense_date >= startDate && e.expense_date <= endDate
  );

  const grossEarnings = rangeDays.reduce((s, d) => s + Number(d.gross_earnings || 0), 0);
  const totalExpenses = rangeExpenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const hoursWorked = rangeDays.reduce((s, d) => s + Number(d.hours_worked || 0), 0);
  const netProfit = grossEarnings - totalExpenses;

  return {
    gross_earnings: Number(grossEarnings.toFixed(2)),
    total_expenses: Number(totalExpenses.toFixed(2)),
    net_profit: Number(netProfit.toFixed(2)),
    hours_worked: Number(hoursWorked.toFixed(2)),
    days_worked: rangeDays.length,
    average_daily_earnings:
      rangeDays.length > 0 ? Number((grossEarnings / rangeDays.length).toFixed(2)) : 0,
    average_hourly_earnings:
      hoursWorked > 0 ? Number((grossEarnings / hoursWorked).toFixed(2)) : 0,
    profit_margin_percent:
      grossEarnings > 0 ? Number(((netProfit / grossEarnings) * 100).toFixed(1)) : 0,
  };
}

export async function getDashboardData(supabase, userId, { period = 'week' } = {}) {
  const todayISO = getTodayISO();
  const currentWeek = getWeekRange(todayISO);
  const prevWeek = getPreviousRange(currentWeek.startDate, currentWeek.endDate);
  const currentMonth = getMonthRange(todayISO);
  const prevMonth = getPreviousRange(currentMonth.startDate, currentMonth.endDate);

  let selectedRange = currentWeek;
  let comparisonRange = prevWeek;
  let periodLabel = 'Semana atual';

  if (period === 'month') {
    selectedRange = currentMonth;
    comparisonRange = prevMonth;
    periodLabel = 'Mês atual';
  } else if (period === 'last7') {
    selectedRange = { startDate: addDays(todayISO, -6), endDate: todayISO };
    comparisonRange = getPreviousRange(selectedRange.startDate, selectedRange.endDate);
    periodLabel = 'Últimos 7 dias';
  } else if (period === 'last30') {
    selectedRange = { startDate: addDays(todayISO, -29), endDate: todayISO };
    comparisonRange = getPreviousRange(selectedRange.startDate, selectedRange.endDate);
    periodLabel = 'Últimos 30 dias';
  }

  const allStarts = [
    prevWeek.startDate,
    prevMonth.startDate,
    comparisonRange.startDate,
    selectedRange.startDate,
  ];
  const allEnds = [currentWeek.endDate, currentMonth.endDate, selectedRange.endDate];

  const fetchStart = allStarts.reduce((min, d) => (d < min ? d : min), allStarts[0]);
  const fetchEnd = allEnds.reduce((max, d) => (d > max ? d : max), allEnds[0]);

  const [workDaysRes, expensesRes, goals, commitmentsData] = await Promise.all([
    supabase
      .from('work_days')
      .select('*')
      .eq('user_id', userId)
      .gte('work_date', fetchStart)
      .lte('work_date', fetchEnd)
      .order('work_date', { ascending: true }),
    supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .gte('expense_date', fetchStart)
      .lte('expense_date', fetchEnd)
      .order('expense_date', { ascending: true }),
    listGoals(supabase, userId),
    listCommitments(supabase, userId),
  ]);

  if (workDaysRes.error) {
    throw new AppError(`Erro ao carregar ganhos do dashboard: ${workDaysRes.error.message}`, 500);
  }
  if (expensesRes.error) {
    throw new AppError(`Erro ao carregar despesas do dashboard: ${expensesRes.error.message}`, 500);
  }

  const workDays = workDaysRes.data || [];
  const expenses = expensesRes.data || [];

  const currentSummary = summarizeRange(
    workDays,
    expenses,
    selectedRange.startDate,
    selectedRange.endDate
  );
  const previousSummary = summarizeRange(
    workDays,
    expenses,
    comparisonRange.startDate,
    comparisonRange.endDate
  );

  const weeklySummary = summarizeRange(
    workDays,
    expenses,
    currentWeek.startDate,
    currentWeek.endDate
  );
  const previousWeeklySummary = summarizeRange(
    workDays,
    expenses,
    prevWeek.startDate,
    prevWeek.endDate
  );

  const monthlySummary = summarizeRange(
    workDays,
    expenses,
    currentMonth.startDate,
    currentMonth.endDate
  );
  const previousMonthlySummary = summarizeRange(
    workDays,
    expenses,
    prevMonth.startDate,
    prevMonth.endDate
  );

  // Série diária para o gráfico de faturamento x despesas
  const earningsByDate = new Map();
  const expensesByDate = new Map();
  for (const day of workDays) {
    if (day.work_date >= selectedRange.startDate && day.work_date <= selectedRange.endDate) {
      earningsByDate.set(
        day.work_date,
        (earningsByDate.get(day.work_date) || 0) + Number(day.gross_earnings || 0)
      );
    }
  }
  for (const exp of expenses) {
    if (exp.expense_date >= selectedRange.startDate && exp.expense_date <= selectedRange.endDate) {
      expensesByDate.set(
        exp.expense_date,
        (expensesByDate.get(exp.expense_date) || 0) + Number(exp.amount || 0)
      );
    }
  }

  const dailySeries = enumerateDates(selectedRange.startDate, selectedRange.endDate).map((date) => {
    const earnings = Number((earningsByDate.get(date) || 0).toFixed(2));
    const dayExpenses = Number((expensesByDate.get(date) || 0).toFixed(2));
    return {
      date,
      gross_earnings: earnings,
      total_expenses: dayExpenses,
      net_profit: Number((earnings - dayExpenses).toFixed(2)),
    };
  });

  // Resumo de despesas por categoria no período selecionado
  const categoryTotals = new Map();
  for (const exp of expenses) {
    if (exp.expense_date >= selectedRange.startDate && exp.expense_date <= selectedRange.endDate) {
      categoryTotals.set(
        exp.category,
        (categoryTotals.get(exp.category) || 0) + Number(exp.amount || 0)
      );
    }
  }

  const expensesByCategory = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({
      category,
      amount: Number(amount.toFixed(2)),
      percentage:
        currentSummary.total_expenses > 0
          ? Number(((amount / currentSummary.total_expenses) * 100).toFixed(1))
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  const activeGoals = goals.filter((g) => g.is_active).slice(0, 3);
  const upcomingCommitments = commitmentsData.items
    .filter((c) => c.computed_status !== 'paid')
    .slice(0, 5);

  return {
    period,
    period_label: periodLabel,
    range: selectedRange,
    kpis: {
      ...currentSummary,
      variations: {
        net_profit_percent: calcVariationPercent(
          currentSummary.net_profit,
          previousSummary.net_profit
        ),
        gross_earnings_percent: calcVariationPercent(
          currentSummary.gross_earnings,
          previousSummary.gross_earnings
        ),
        total_expenses_percent: calcVariationPercent(
          currentSummary.total_expenses,
          previousSummary.total_expenses
        ),
      },
    },
    weekly: {
      ...weeklySummary,
      range: currentWeek,
      earnings_variation_percent: calcVariationPercent(
        weeklySummary.gross_earnings,
        previousWeeklySummary.gross_earnings
      ),
    },
    monthly: {
      ...monthlySummary,
      range: currentMonth,
      earnings_variation_percent: calcVariationPercent(
        monthlySummary.gross_earnings,
        previousMonthlySummary.gross_earnings
      ),
    },
    daily_series: dailySeries,
    expenses_by_category: expensesByCategory,
    active_goals: activeGoals,
    upcoming_commitments: upcomingCommitments,
    commitments_summary: commitmentsData.summary,
  };
}
