import * as expenseService from '../services/expenseService.js';

export async function list(req, res, next) {
  try {
    const data = await expenseService.listExpenses(req.supabase, req.user.id, {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      category: req.query.category,
    });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const expense = await expenseService.createExpense(req.supabase, req.user.id, req.body);
    return res.status(201).json(expense);
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const expense = await expenseService.updateExpense(
      req.supabase,
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json(expense);
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await expenseService.deleteExpense(req.supabase, req.user.id, req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
