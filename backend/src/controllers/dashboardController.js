import * as dashboardService from '../services/dashboardService.js';

export async function getSummary(req, res, next) {
  try {
    const data = await dashboardService.getDashboardData(req.supabase, req.user.id, {
      period: req.query.period || 'week',
    });
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
}
