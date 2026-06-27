import { Router } from 'express';
import { getToppings, getToppingById, createTopping, updateTopping, deleteTopping } from '../controllers/topping.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', getToppings);
router.get('/:id', getToppingById);
router.post('/', verifyToken, requireAdmin, createTopping);
router.put('/:id', verifyToken, requireAdmin, updateTopping);
router.delete('/:id', verifyToken, requireAdmin, deleteTopping);

export default router;