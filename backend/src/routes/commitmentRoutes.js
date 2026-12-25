import { Router } from 'express';
import * as commitmentController from '../controllers/commitmentController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', commitmentController.list);
router.post('/', commitmentController.create);
router.put('/:id', commitmentController.update);
router.patch('/:id/toggle', commitmentController.toggleStatus);
router.delete('/:id', commitmentController.remove);

export default router;
