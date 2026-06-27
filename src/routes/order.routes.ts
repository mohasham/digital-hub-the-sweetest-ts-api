import { Router } from 'express';
import { getOrders, getOrderById, createOrder, updateOrder, deleteOrder, checkout } from '../controllers/order.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', verifyToken, requireAdmin, getOrders);
router.get('/:id', verifyToken, getOrderById);
router.post('/checkout', verifyToken, checkout);
router.put('/:id', verifyToken, requireAdmin, updateOrder);
router.delete('/:id', verifyToken, requireAdmin, deleteOrder);

export default router;