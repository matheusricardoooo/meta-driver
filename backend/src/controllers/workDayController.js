import * as workDayService from '../services/workDayService.js';

export async function list(req, res, next) {
  try {
    const data = await workDayService.listWorkDays(req.supabase, req.user.id, {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const workDay = await workDayService.createWorkDay(req.supabase, req.user.id, req.body);
    return res.status(201).json(workDay);
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const workDay = await workDayService.updateWorkDay(
      req.supabase,
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json(workDay);
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await workDayService.deleteWorkDay(req.supabase, req.user.id, req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
