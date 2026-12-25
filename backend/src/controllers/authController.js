import * as authService from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const result = await authService.refreshSession(req.body.refresh_token);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res, next) {
  try {
    const profile = await authService.getUserProfile(req.supabase, req.user);
    return res.status(200).json({ user: profile });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const profile = await authService.updateUserProfile(req.supabase, req.user, req.body);
    return res.status(200).json({ user: profile });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res) {
  return res.status(200).json({ message: 'Sessão encerrada com sucesso.' });
}
