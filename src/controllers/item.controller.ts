import { Response } from 'express';
import { Item } from '../models/item.model.js';
import { ProductType } from '../models/type.model.js';
import { Size } from '../models/size.model.js';
import { Chocolate } from '../models/chocolate.model.js';
import { Topping } from '../models/topping.model.js';
import { itemSchema } from '../validators/item.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// List all active items (cart + ordered, for the logged-in context)
export const getItems = async (_req: AuthRequest, res: Response) => {
  const items = await Item.find({ deleted_at: null });
  res.json(items);
};

// Admin-only: view soft-deleted items
export const getDeletedItems = async (_req: AuthRequest, res: Response) => {
  const items = await Item.find({ deleted_at: { $ne: null } });
  res.json(items);
};

// Fetch a single item by ID
export const getItemById = async (req: AuthRequest, res: Response) => {
  const item = await Item.findOne({ _id: req.params.id, deleted_at: null });
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json(item);
};

// Add an item to the logged-in user's cart. The price is calculated
// server-side from type/size/chocolate/topping prices — the client never
// sends a price directly, preventing price tampering.
export const createItem = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = itemSchema.parse(req.body);

    const type = await ProductType.findOne({ _id: parsed.type_id, deleted_at: null });
    if (!type) return res.status(404).json({ message: 'Type not found' });

    let price = type.type_price;

    if (parsed.size_id) {
      const size = await Size.findOne({ _id: parsed.size_id, deleted_at: null });
      if (!size) return res.status(404).json({ message: 'Size not found' });
      price += size.size_price;
    }
    if (parsed.chocolate_id) {
      const chocolate = await Chocolate.findOne({ _id: parsed.chocolate_id, deleted_at: null });
      if (!chocolate) return res.status(404).json({ message: 'Chocolate not found' });
      price += chocolate.chocolate_price;
    }
    if (parsed.topping_id) {
      const topping = await Topping.findOne({ _id: parsed.topping_id, deleted_at: null });
      if (!topping) return res.status(404).json({ message: 'Topping not found' });
      price += topping.topping_price;
    }

    const item = await Item.create({
      ...parsed,
      user_id: req.user!.user_id,
      item_price: price * parsed.quantity,
      order_id: null, // stays in the cart until checkout() attaches a real order_id
    });

    res.status(201).json(item);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating item', error: err });
  }
};

// Update an item (e.g. change quantity/customization while still in cart)
export const updateItem = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = itemSchema.partial().parse(req.body);
    const item = await Item.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      parsed,
      { new: true }
    );
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating item', error: err });
  }
};

// Soft delete an item (e.g. remove from cart). No last_modified_by here —
// items don't track an admin editor, only the owning user via user_id.
export const deleteItem = async (req: AuthRequest, res: Response) => {
  const item = await Item.softDelete({ _id: req.params.id });
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json({ message: 'Item soft-deleted', item });
};

// Restore a previously removed item
export const restoreItem = async (req: AuthRequest, res: Response) => {
  const item = await Item.restore({ _id: req.params.id });
  if (!item) return res.status(404).json({ message: 'Item not found or not deleted' });
  res.json({ message: 'Item restored', item });
};