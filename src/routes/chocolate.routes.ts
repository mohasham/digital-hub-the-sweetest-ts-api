import { Router } from 'express';
import { getChocolates, getChocolateById, createChocolate, updateChocolate, deleteChocolate } from '../controllers/chocolate.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getChocolates);
router.get('/:id', getChocolateById);
router.post('/', verifyToken, requireAdmin, createChocolate);
router.put('/:id', verifyToken, requireAdmin, updateChocolate);
router.delete('/:id', verifyToken, requireAdmin, deleteChocolate);

export default router;