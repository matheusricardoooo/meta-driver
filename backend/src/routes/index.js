import { Router } from 'express';
import { isSupabaseConfigured } from '../config/env.js';
import authRoutes from './authRoutes.js';
import commitmentRoutes from './commitmentRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import goalRoutes from './goalRoutes.js';
import workDayRoutes from './workDayRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'MetaDriver API',
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/work-days', workDayRoutes);
router.use('/expenses', expenseRoutes);
router.use('/goals', goalRoutes);
router.use('/commitments', commitmentRoutes);

export default router;
