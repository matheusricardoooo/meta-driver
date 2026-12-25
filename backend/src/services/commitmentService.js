import { AppError } from '../middlewares/errorHandler.js';
import { addDays, addMonths, getTodayISO } from '../utils/dateUtils.js';
import {
  assertDate,
  assertEnum,
  assertNumber,
  assertRequiredString,
  COMMITMENT_CATEGORIES,
  COMMITMENT_RECURRENCES,
} from '../utils/validators.js';

function enrichCommitment(item, todayISO) {
  const amount = Number(item.amount);
  let computedStatus = item.status; // 'paid' | 'pending'
  let isDueSoon = false;

  if (item.status !== 'paid') {
    if (item.due_date < todayISO) {
      computedStatus = 'overdue';
    } else {
      const soonLimit = addDays(todayISO, 3);
      isDueSoon = item.due_date <= soonLimit;
    }
  }

  return {
    ...item,
    amount,
    computed_status: computedStatus,
    is_due_soon: isDueSoon,
  };
}

export async function listCommitments(supabase, userId, { status } = {}) {
  const { data, error } = await supabase
    .from('commitments')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });

  if (error) {
    throw new AppError(`Erro ao listar compromissos: ${error.message}`, 500);
  }

  const todayISO = getTodayISO();
  const allItems = (data || []).map((item) => enrichCommitment(item, todayISO));

  const summary = allItems.reduce(
    (acc, item) => {
      if (item.computed_status === 'paid') {
        acc.total_paid += item.amount;
        acc.paid_count += 1;
      } else if (item.computed_status === 'overdue') {
        acc.total_overdue += item.amount;
        acc.overdue_count += 1;
      } else {
        acc.total_pending += item.amount;
        acc.pending_count += 1;
      }
      return acc;
    },
    {
      total_paid: 0,
      total_pending: 0,
      total_overdue: 0,
      paid_count: 0,
      pending_count: 0,
      overdue_count: 0,
    }
  );

  const filteredItems =
    status && ['paid', 'pending', 'overdue'].includes(status)
      ? allItems.filter((item) => item.computed_status === status)
      : allItems;

  return {
    items: filteredItems,
    summary: {
      total_paid: Number(summary.total_paid.toFixed(2)),
      total_pending: Number(summary.total_pending.toFixed(2)),
      total_overdue: Number(summary.total_overdue.toFixed(2)),
      paid_count: summary.paid_count,
      pending_count: summary.pending_count,
      overdue_count: summary.overdue_count,
    },
  };
}

export async function createCommitment(supabase, userId, payload) {
  const description = assertRequiredString(payload.description, 'Descrição do compromisso');
  const category = assertEnum(
    payload.category || 'outros',
    COMMITMENT_CATEGORIES,
    'Categoria'
  );
  const amount = assertNumber(payload.amount, 'Valor', { min: 0.01 });
  const dueDate = assertDate(payload.due_date, 'Data de vencimento');
  const recurrence = assertEnum(
    payload.recurrence || 'monthly',
    COMMITMENT_RECURRENCES,
    'Recorrência'
  );
  const status = payload.status === 'paid' ? 'paid' : 'pending';
  const notes = payload.notes ? String(payload.notes).trim() : null;

  const { data, error } = await supabase
    .from('commitments')
    .insert({
      user_id: userId,
      description,
      category,
      amount,
      due_date: dueDate,
      recurrence,
      status,
      paid_at: status === 'paid' ? new Date().toISOString() : null,
      notes,
    })
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao criar compromisso: ${error.message}`, 400);
  }

  return enrichCommitment(data, getTodayISO());
}

export async function updateCommitment(supabase, userId, id, payload) {
  const updates = {};

  if (payload.description !== undefined) {
    updates.description = assertRequiredString(payload.description, 'Descrição do compromisso');
  }
  if (payload.category !== undefined) {
    updates.category = assertEnum(payload.category, COMMITMENT_CATEGORIES, 'Categoria');
  }
  if (payload.amount !== undefined) {
    updates.amount = assertNumber(payload.amount, 'Valor', { min: 0.01 });
  }
  if (payload.due_date !== undefined) {
    updates.due_date = assertDate(payload.due_date, 'Data de vencimento');
  }
  if (payload.recurrence !== undefined) {
    updates.recurrence = assertEnum(payload.recurrence, COMMITMENT_RECURRENCES, 'Recorrência');
  }
  if (payload.status !== undefined) {
    updates.status = payload.status === 'paid' ? 'paid' : 'pending';
    updates.paid_at = updates.status === 'paid' ? new Date().toISOString() : null;
  }
  if (payload.notes !== undefined) {
    updates.notes = payload.notes ? String(payload.notes).trim() : null;
  }

  const { data, error } = await supabase
    .from('commitments')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) {
    throw new AppError(`Erro ao atualizar compromisso: ${error.message}`, 400);
  }
  if (!data) {
    throw new AppError('Compromisso não encontrado.', 404);
  }

  return enrichCommitment(data, getTodayISO());
}

export async function toggleCommitmentStatus(supabase, userId, id, { createNextOccurrence = false } = {}) {
  const { data: existing, error: fetchError } = await supabase
    .from('commitments')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (fetchError || !existing) {
    throw new AppError('Compromisso não encontrado.', 404);
  }

  const nextStatus = existing.status === 'paid' ? 'pending' : 'paid';
  const { data: updated, error: updateError } = await supabase
    .from('commitments')
    .update({
      status: nextStatus,
      paid_at: nextStatus === 'paid' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (updateError) {
    throw new AppError(`Erro ao alterar status do compromisso: ${updateError.message}`, 400);
  }

  let nextCommitment = null;
  if (nextStatus === 'paid' && createNextOccurrence && existing.recurrence !== 'once') {
    let nextDueDate = existing.due_date;
    if (existing.recurrence === 'weekly') nextDueDate = addDays(existing.due_date, 7);
    if (existing.recurrence === 'monthly') nextDueDate = addMonths(existing.due_date, 1);
    if (existing.recurrence === 'yearly') nextDueDate = addMonths(existing.due_date, 12);

    const { data: created } = await supabase
      .from('commitments')
      .insert({
        user_id: userId,
        description: existing.description,
        category: existing.category,
        amount: existing.amount,
        due_date: nextDueDate,
        recurrence: existing.recurrence,
        status: 'pending',
        notes: existing.notes,
      })
      .select('*')
      .single();

    if (created) {
      nextCommitment = enrichCommitment(created, getTodayISO());
    }
  }

  return {
    commitment: enrichCommitment(updated, getTodayISO()),
    next_occurrence: nextCommitment,
  };
}

export async function deleteCommitment(supabase, userId, id) {
  const { error } = await supabase
    .from('commitments')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError(`Erro ao remover compromisso: ${error.message}`, 400);
  }
}
