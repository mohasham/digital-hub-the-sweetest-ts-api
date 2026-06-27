import { Router } from 'express';
import { getTypes, getTypeById, createType, updateType, deleteType } from '../controllers/type.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getTypes);
router.get('/:id', getTypeById);
router.post('/', verifyToken, requireAdmin, createType);
router.put('/:id', verifyToken, requireAdmin, updateType);
router.delete('/:id', verifyToken, requireAdmin, deleteType);

export default router;