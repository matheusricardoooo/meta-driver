import { AppError } from '../middlewares/errorHandler.js';
import { assertDate, assertNumber, isValidISODate } from '../utils/validators.js';

export async function listWorkDays(supabase, userId, { startDate, endDate } = {}) {
  let workDaysQuery = supabase
    .from('work_days')
    .select('*')
    .eq('user_id', userId)
    .order('work_date', { ascending: false });

  if (startDate && isValidISODate(startDate)) {
    workDaysQuery = workDaysQuery.gte('work_date', startDate);
  }
  if (endDate && isValidISODate(endDate)) {
    workDaysQuery = workDaysQuery.lte('work_date', endDate);
  }

  const { data: workDays, error: workDaysError } = await workDaysQuery;
  if (workDaysError) {
    throw new AppError(`Erro ao buscar dias trabalhados: ${workDaysError.message}`, 500);
  }

  let expensesQuery = supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .order('expense_date', { ascending: false });

  if (startDate && isValidISODate(startDate)) {
    expensesQuery = expensesQuery.gte('expense_date', startDate);
  }
  if (endDate && isValidISODate(endDate)) {
    expensesQuery = expensesQuery.lte('expense_date', endDate);
  }

  const { data: expenses, error: expensesError } = await expensesQuery;
  if (expensesError) {
    throw new AppError(`Erro ao buscar despesas relacionadas: ${expensesError.message}`, 500);
  }

  const expensesByWorkDayId = new Map();
  const expensesByDate = new Map();

  for (const expense of expenses || []) {
    if (expense.work_day_id) {
      const list = expensesByWorkDayId.get(expense.work_day_id) || [];
      list.push(expense);
      expensesByWorkDayId.set(expense.work_day_id, list);
    } else {
      const list = expensesByDate.get(expense.expense_date) || [];
      list.push(expense);
      expensesByDate.set(expense.expense_date, list);
    }
  }

  const enriched = (workDays || []).map((day) => {
    const linked = [
      ...(expensesByWorkDayId.get(day.id) || []),
      ...(expensesByDate.get(day.work_date) || []),
    ];
    const totalExpenses = linked.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const grossEarnings = Number(day.gross_earnings || 0);
    const hoursWorked = Number(day.hours_worked || 0);
    const netProfit = grossEarnings - totalExpenses;
    const hourlyRate = hoursWorked > 0 ? grossEarnings / hoursWorked : 0;

    return {
      ...day,
      gross_earnings: grossEarnings,
      hours_worked: hoursWorked,
      total_expenses: Number(totalExpenses.toFixed(2)),
      net_profit: Number(netProfit.toFixed(2)),
      hourly_rate: Number(hourlyRate.toFixed(2)),
      expenses: linked.map((exp) => ({ ...exp, amount: Number(exp.amount) })),
    };
  });

  const totals = enriched.reduce(
    (acc, day) => {
      acc.gross_earnings += day.gross_earnings;
      acc.total_expenses += day.total_expenses;
      acc.net_profit += day.net_profit;
      acc.hours_worked += day.hours_worked;
      acc.days_count += 1;
      return acc;
    },
    { gross_earnings: 0, total_expenses: 0, net_profit: 0, hours_worked: 0, days_count: 0 }
  );

  return {
    items: enriched,
    summary: {
      gross_earnings: Number(totals.gross_earnings.toFixed(2)),
      total_expenses: Number(totals.total_expenses.toFixed(2)),
      net_profit: Number(totals.net_profit.toFixed(2)),
      hours_worked: Number(totals.hours_worked.toFixed(2)),
      days_count: totals.days_count,
    },
  };
}

export async function createWorkDay(supabase, userId, payload) {
  const workDate = assertDate(payload.work_date, 'Data do trabalho');
  const grossEarnings = assertNumber(payload.gross_earnings, 'Total apurado', { min: 0 });
  const hoursWorked = assertNumber(payload.hours_worked ?? 0, 'Horas trabalhadas', {
    min: 0,
    max: 24,
  });
  const notes = payload.notes ? String(payload.notes).trim() : null;

  const { data, error } = await supabase
    .from('work_days')
    .insert({
      user_id: userId,
      work_date: workDate,
      gross_earnings: grossEarnings,
      hours_worked: hoursWorked,
      notes,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new AppError(
        'Já existe um registro para esta data. Edite o dia existente ou escolha outra data.',
        409
      );
    }
    throw new AppError(`Erro ao registrar dia trabalhado: ${error.message}`, 400);
  }

  return {
    ...data,
    gross_earnings: Number(data.gross_earnings),
    hours_worked: Number(data.hours_worked),
  };
}

export async function updateWorkDay(supabase, userId, id, payload) {
  const updates = {};
  if (payload.work_date !== undefined) {
    updates.work_date = assertDate(payload.work_date, 'Data do trabalho');
  }
  if (payload.gross_earnings !== undefined) {
    updates.gross_earnings = assertNumber(payload.gross_earnings, 'Total apurado', { min: 0 });
  }
  if (payload.hours_worked !== undefined) {
    updates.hours_worked = assertNumber(payload.hours_worked, 'Horas trabalhadas', {
      min: 0,
      max: 24,
    });
  }
  if (payload.notes !== undefined) {
    updates.notes = payload.notes ? String(payload.notes).trim() : null;
  }

  const { data, error } = await supabase
    .from('work_days')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new AppError('Já existe outro registro nesta data.', 409);
    }
    throw new AppError(`Erro ao atualizar dia trabalhado: ${error.message}`, 400);
  }

  if (!data) {
    throw new AppError('Dia trabalhado não encontrado.', 404);
  }

  return {
    ...data,
    gross_earnings: Number(data.gross_earnings),
    hours_worked: Number(data.hours_worked),
  };
}

export async function deleteWorkDay(supabase, userId, id) {
  const { error } = await supabase
    .from('work_days')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError(`Erro ao remover dia trabalhado: ${error.message}`, 400);
  }
}
