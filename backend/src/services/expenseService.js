import { AppError } from '../middlewares/errorHandler.js';
import {
  assertDate,
  assertEnum,
  assertNumber,
  assertRequiredString,
  EXPENSE_CATEGORIES,
  isValidISODate,
} from '../utils/validators.js';

export async function listExpenses(supabase, userId, { startDate, endDate, category } = {}) {
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('user_id', userId)
    .order('expense_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (startDate && isValidISODate(startDate)) {
    query = query.gte('expense_date', startDate);
  }
  if (endDate && isValidISODate(endDate)) {
    query = query.lte('expense_date', endDate);
  }
  if (category && EXPENSE_CATEGORIES.includes(category)) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) {
    throw new AppError(`Erro ao listar despesas: ${error.message}`, 500);
  }

  const items = (data || []).map((item) => ({
    ...item,
    amount: Number(item.amount),
  }));

  const byCategoryMap = new Map();
  let totalAmount = 0;

  for (const item of items) {
    totalAmount += item.amount;
    byCategoryMap.set(item.category, (byCategoryMap.get(item.category) || 0) + item.amount);
  }

  const byCategory = Array.from(byCategoryMap.entries())
    .map(([cat, amount]) => ({
      category: cat,
      amount: Number(amount.toFixed(2)),
      percentage: totalAmount > 0 ? Number(((amount / totalAmount) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    items,
    summary: {
      total_amount: Number(totalAmount.toFixed(2)),
      count: items.length,
      by_category: byCategory,
    },
  };
}

export async function createExpense(supabase, userId, payload) {
  const description = assertRequiredString(payload.description, 'Descrição da despesa');
  const category = assertEnum(payload.category, EXPENSE_CATEGORIES, 'Categoria');
  const amount = assertNumber(payload.amount, 'Valor da despesa', { min: 0.01 });
  const expenseDate = assertDate(payload.expense_date, 'Data da despesa');

  let workDayId = payload.work_day_id || null;

  // Se o usuário não vinculou manualmente, tenta associar ao dia trabalhado da mesma data
  if (!workDayId) {
    const { data: matchingDay } = await supabase
      .from('work_days')
      .select('id')
      .eq('user_id', userId)
      .eq('work_date', expenseDate)
      .maybeSingle();

    if (matchingDay?.id) {
      workDayId = matchingDay.id;
    }
  }

  const { data, error } = await supabase
    .from('expenses')
    .insert({
      user_id: userId,
      work_day_id: workDayId,
      description,
      category,
      amount,
      expense_date: expenseDate,
    })
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao registrar despesa: ${error.message}`, 400);
  }

  return { ...data, amount: Number(data.amount) };
}

export async function updateExpense(supabase, userId, id, payload) {
  const updates = {};

  if (payload.description !== undefined) {
    updates.description = assertRequiredString(payload.description, 'Descrição da despesa');
  }
  if (payload.category !== undefined) {
    updates.category = assertEnum(payload.category, EXPENSE_CATEGORIES, 'Categoria');
  }
  if (payload.amount !== undefined) {
    updates.amount = assertNumber(payload.amount, 'Valor da despesa', { min: 0.01 });
  }
  if (payload.expense_date !== undefined) {
    updates.expense_date = assertDate(payload.expense_date, 'Data da despesa');
  }
  if (payload.work_day_id !== undefined) {
    updates.work_day_id = payload.work_day_id || null;
  }

  const { data, error } = await supabase
    .from('expenses')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao atualizar despesa: ${error.message}`, 400);
  }

  if (!data) {
    throw new AppError('Despesa não encontrada.', 404);
  }

  return { ...data, amount: Number(data.amount) };
}

export async function deleteExpense(supabase, userId, id) {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError(`Erro ao remover despesa: ${error.message}`, 400);
  }
}
