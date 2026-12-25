import { Router } from 'express';
import * as workDayController from '../controllers/workDayController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', workDayController.list);
router.post('/', workDayController.create);
router.put('/:id', workDayController.update);
router.delete('/:id', workDayController.remove);

export default router;
