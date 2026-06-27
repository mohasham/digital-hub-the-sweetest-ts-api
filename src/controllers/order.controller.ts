import { Response } from 'express';
import { Order } from '../models/order.model.js';
import { Item } from '../models/item.model.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Admin-only: list all active orders, with the customer's basic info populated
export const getOrders = async (_req: AuthRequest, res: Response) => {
  const orders = await Order.find({ deleted_at: null }).populate('user_id', 'username email');
  res.json(orders);
};

// Admin-only: view soft-deleted orders
export const getDeletedOrders = async (_req: AuthRequest, res: Response) => {
  const orders = await Order.find({ deleted_at: { $ne: null } });
  res.json(orders);
};

// Fetch a single order (logged-in user can view their own; admin can view any —
// finer-grained ownership check could be added here if needed)
export const getOrderById = async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, deleted_at: null }).populate('user_id', 'username email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
};

// Direct order creation (rarely used directly — checkout() below is the
// normal path from a customer's cart). Kept for admin/manual order creation.
export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const order = await Order.create(req.body);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Error creating order', error: err });
  }
};

// Admin-only: update an order (typically changing order_status)
export const updateOrder = async (req: AuthRequest, res: Response) => {
  const order = await Order.updateWithUser({ _id: req.params.id }, req.body, req.user!.user_id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
};

// Admin-only: soft delete an order
export const deleteOrder = async (req: AuthRequest, res: Response) => {
  const order = await Order.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ message: 'Order soft-deleted', order });
};

// Admin-only: restore a previously deleted order
export const restoreOrder = async (req: AuthRequest, res: Response) => {
  const order = await Order.restore({ _id: req.params.id }, req.user!.user_id);
  if (!order) return res.status(404).json({ message: 'Order not found or not deleted' });
  res.json({ message: 'Order restored', order });
};

// The real "place order" action: takes everything currently sitting in the
// logged-in user's cart (items with order_id === null) and converts it into
// a real Order document, then attaches all those items to it.
export const checkout = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.user_id;
    const { payment_method } = req.body;

    const cartItems = await Item.find({ user_id: userId, order_id: null, deleted_at: null });
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // total is calculated server-side from the items' stored prices —
    // never trust a client-supplied total
    const totalPrice = cartItems.reduce((sum, item) => sum + item.item_price, 0);

    const order = await Order.create({
      user_id: userId,
      total_price: totalPrice,
      payment_method,
      order_status: 'pending',
    });

    // attach every cart item to the newly created order
    await Item.updateMany(
      { user_id: userId, order_id: null, deleted_at: null },
      { $set: { order_id: order._id } }
    );

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (err) {
    res.status(500).json({ message: 'Error during checkout', error: err });
  }
};