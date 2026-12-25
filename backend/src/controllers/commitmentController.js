import * as commitmentService from '../services/commitmentService.js';

export async function list(req, res, next) {
  try {
    const data = await commitmentService.listCommitments(req.supabase, req.user.id, {
      status: req.query.status,
    });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const item = await commitmentService.createCommitment(req.supabase, req.user.id, req.body);
    return res.status(201).json(item);
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const item = await commitmentService.updateCommitment(
      req.supabase,
      req.user.id,
      req.params.id,
      req.body
    );
    return res.status(200).json(item);
  } catch (err) {
    return next(err);
  }
}

export async function toggleStatus(req, res, next) {
  try {
    const result = await commitmentService.toggleCommitmentStatus(
      req.supabase,
      req.user.id,
      req.params.id,
      { createNextOccurrence: Boolean(req.body?.create_next_occurrence) }
    );
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await commitmentService.deleteCommitment(req.supabase, req.user.id, req.params.id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
