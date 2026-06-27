import { Router } from 'express';
import { getSizes, getSizeById, createSize, updateSize, deleteSize } from '../controllers/size.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getSizes);
router.get('/:id', getSizeById);
router.post('/', verifyToken, requireAdmin, createSize);
router.put('/:id', verifyToken, requireAdmin, updateSize);
router.delete('/:id', verifyToken, requireAdmin, deleteSize);

export default router;