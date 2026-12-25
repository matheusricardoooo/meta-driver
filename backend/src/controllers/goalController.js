import * as goalService from '../services/goalService.js';

export async function list(req, res, next) {
  try {
    const goals = await goalService.listGoals(req.supabase, req.user.id);
    return res.status(200).json({ items: goals });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const goal = await goalService.createGoal(req.supabase, req.user.id, req.body);
    return res.status(201).json(goal);
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const goal = await goalService.updateGoal(
      req.supabase,
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json(goal);
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await goalService.deleteGoal(req.supabase, req.user.id, req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
