import { AppError } from '../middlewares/errorHandler.js';
import { diffInDaysInclusive, getMonthRange, getWeekRange } from '../utils/dateUtils.js';
import {
  assertDate,
  assertEnum,
  assertNumber,
  assertRequiredString,
  GOAL_PERIOD_TYPES,
} from '../utils/validators.js';

function computeGoalMetrics(goal, workDays = [], fuelExpenses = []) {
  const dailyTarget = Number(goal.daily_target);
  const dailyFuel = Number(goal.daily_fuel_estimate);
  const daysPerWeek = Number(goal.work_days_per_week);
  const hoursPerDay = Number(goal.work_hours_per_day);

  const weeklyEarningsEstimate = dailyTarget * daysPerWeek;
  const weeklyFuelEstimate = dailyFuel * daysPerWeek;
  const weeklyNetEstimate = weeklyEarningsEstimate - weeklyFuelEstimate;
  const hourlyTarget = hoursPerDay > 0 ? dailyTarget / hoursPerDay : 0;

  const spanDays = diffInDaysInclusive(goal.start_date, goal.end_date);
  const plannedWorkDays =
    goal.period_type === 'weekly'
      ? daysPerWeek
      : Math.max(1, Math.round((spanDays / 7) * daysPerWeek));

  const expectedTotal = plannedWorkDays * dailyTarget;
  const expectedFuelTotal = plannedWorkDays * dailyFuel;

  const daysInPeriod = workDays.filter(
    (d) => d.work_date >= goal.start_date && d.work_date <= goal.end_date
  );
  const achievedTotal = daysInPeriod.reduce(
    (sum, d) => sum + Number(d.gross_earnings || 0),
    0
  );

  const fuelSpentInPeriod = fuelExpenses
    .filter((e) => e.expense_date >= goal.start_date && e.expense_date <= goal.end_date)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const progressPercent =
    expectedTotal > 0 ? Number(((achievedTotal / expectedTotal) * 100).toFixed(1)) : 0;

  const remainingAmount = Math.max(0, expectedTotal - achievedTotal);

  return {
    ...goal,
    daily_target: dailyTarget,
    daily_fuel_estimate: dailyFuel,
    work_days_per_week: daysPerWeek,
    work_hours_per_day: hoursPerDay,
    metrics: {
      weekly_earnings_estimate: Number(weeklyEarningsEstimate.toFixed(2)),
      weekly_fuel_estimate: Number(weeklyFuelEstimate.toFixed(2)),
      weekly_net_estimate: Number(weeklyNetEstimate.toFixed(2)),
      hourly_target: Number(hourlyTarget.toFixed(2)),
      planned_work_days: plannedWorkDays,
      days_worked_in_period: daysInPeriod.length,
      expected_total: Number(expectedTotal.toFixed(2)),
      expected_fuel_total: Number(expectedFuelTotal.toFixed(2)),
      achieved_total: Number(achievedTotal.toFixed(2)),
      fuel_spent_in_period: Number(fuelSpentInPeriod.toFixed(2)),
      remaining_amount: Number(remainingAmount.toFixed(2)),
      progress_percent: progressPercent,
      is_completed: achievedTotal >= expectedTotal && expectedTotal > 0,
    },
  };
}

export async function listGoals(supabase, userId) {
  const { data: goals, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .order('is_active', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(`Erro ao buscar metas: ${error.message}`, 500);
  }

  if (!goals || goals.length === 0) {
    return [];
  }

  const minDate = goals.reduce(
    (min, g) => (g.start_date < min ? g.start_date : min),
    goals[0].start_date
  );
  const maxDate = goals.reduce(
    (max, g) => (g.end_date > max ? g.end_date : max),
    goals[0].end_date
  );

  const [{ data: workDays }, { data: fuelExpenses }] = await Promise.all([
    supabase
      .from('work_days')
      .select('work_date, gross_earnings, hours_worked')
      .eq('user_id', userId)
      .gte('work_date', minDate)
      .lte('work_date', maxDate),
    supabase
      .from('expenses')
      .select('expense_date, amount')
      .eq('user_id', userId)
      .eq('category', 'combustivel')
      .gte('expense_date', minDate)
      .lte('expense_date', maxDate),
  ]);

  return goals.map((goal) => computeGoalMetrics(goal, workDays || [], fuelExpenses || []));
}

export async function createGoal(supabase, userId, payload) {
  const name = assertRequiredString(payload.name, 'Nome da meta');
  const dailyTarget = assertNumber(payload.daily_target, 'Meta diária', { min: 1 });
  const dailyFuelEstimate = assertNumber(
    payload.daily_fuel_estimate ?? 0,
    'Estimativa de combustível',
    { min: 0 }
  );
  const workDaysPerWeek = Math.round(
    assertNumber(payload.work_days_per_week, 'Dias trabalhados por semana', {
      min: 1,
      max: 7,
    })
  );
  const workHoursPerDay = assertNumber(
    payload.work_hours_per_day,
    'Horas trabalhadas por dia',
    { min: 0.5, max: 24 }
  );
  const periodType = assertEnum(
    payload.period_type || 'weekly',
    GOAL_PERIOD_TYPES,
    'Período da meta'
  );

  let startDate = payload.start_date;
  let endDate = payload.end_date;

  if (!startDate || !endDate) {
    const range = periodType === 'monthly' ? getMonthRange() : getWeekRange();
    startDate = startDate || range.startDate;
    endDate = endDate || range.endDate;
  }

  assertDate(startDate, 'Data inicial');
  assertDate(endDate, 'Data final');

  if (endDate < startDate) {
    throw new AppError('A data final da meta deve ser igual ou posterior à data inicial.', 400);
  }

  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: userId,
      name,
      daily_target: dailyTarget,
      daily_fuel_estimate: dailyFuelEstimate,
      work_days_per_week: workDaysPerWeek,
      work_hours_per_day: workHoursPerDay,
      period_type: periodType,
      start_date: startDate,
      end_date: endDate,
      is_active: payload.is_active !== false,
    })
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao criar meta: ${error.message}`, 400);
  }

  const [{ data: workDays }, { data: fuelExpenses }] = await Promise.all([
    supabase
      .from('work_days')
      .select('work_date, gross_earnings, hours_worked')
      .eq('user_id', userId)
      .gte('work_date', data.start_date)
      .lte('work_date', data.end_date),
    supabase
      .from('expenses')
      .select('expense_date, amount')
      .eq('user_id', userId)
      .eq('category', 'combustivel')
      .gte('expense_date', data.start_date)
      .lte('expense_date', data.end_date),
  ]);

  return computeGoalMetrics(data, workDays || [], fuelExpenses || []);
}

export async function updateGoal(supabase, userId, id, payload) {
  const updates = {};

  if (payload.name !== undefined) {
    updates.name = assertRequiredString(payload.name, 'Nome da meta');
  }
  if (payload.daily_target !== undefined) {
    updates.daily_target = assertNumber(payload.daily_target, 'Meta diária', { min: 1 });
  }
  if (payload.daily_fuel_estimate !== undefined) {
    updates.daily_fuel_estimate = assertNumber(
      payload.daily_fuel_estimate,
      'Estimativa de combustível',
      { min: 0 }
    );
  }
  if (payload.work_days_per_week !== undefined) {
    updates.work_days_per_week = Math.round(
      assertNumber(payload.work_days_per_week, 'Dias trabalhados por semana', {
        min: 1,
        max: 7,
      })
    );
  }
  if (payload.work_hours_per_day !== undefined) {
    updates.work_hours_per_day = assertNumber(
      payload.work_hours_per_day,
      'Horas trabalhadas por dia',
      { min: 0.5, max: 24 }
    );
  }
  if (payload.period_type !== undefined) {
    updates.period_type = assertEnum(payload.period_type, GOAL_PERIOD_TYPES, 'Período da meta');
  }
  if (payload.start_date !== undefined) {
    updates.start_date = assertDate(payload.start_date, 'Data inicial');
  }
  if (payload.end_date !== undefined) {
    updates.end_date = assertDate(payload.end_date, 'Data final');
  }
  if (payload.is_active !== undefined) {
    updates.is_active = Boolean(payload.is_active);
  }

  const { data, error } = await supabase
    .from('goals')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao atualizar meta: ${error.message}`, 400);
  }
  if (!data) {
    throw new AppError('Meta não encontrada.', 404);
  }

  const [{ data: workDays }, { data: fuelExpenses }] = await Promise.all([
    supabase
      .from('work_days')
      .select('work_date, gross_earnings, hours_worked')
      .eq('user_id', userId)
      .gte('work_date', data.start_date)
      .lte('work_date', data.end_date),
    supabase
      .from('expenses')
      .select('expense_date, amount')
      .eq('user_id', userId)
      .eq('category', 'combustivel')
      .gte('expense_date', data.start_date)
      .lte('expense_date', data.end_date),
  ]);

  return computeGoalMetrics(data, workDays || [], fuelExpenses || []);
}

export async function deleteGoal(supabase, userId, id) {
  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError(`Erro ao remover meta: ${error.message}`, 400);
  }
}
