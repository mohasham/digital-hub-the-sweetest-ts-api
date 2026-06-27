import { Response } from 'express';
import { Topping } from '../models/topping.model.js';
import { toppingSchema } from '../validators/topping.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list active toppings
export const getToppings = async (_req: AuthRequest, res: Response) => {
  const toppings = await Topping.find({ deleted_at: null });
  res.json(toppings);
};

// Admin-only: view soft-deleted toppings
export const getDeletedToppings = async (_req: AuthRequest, res: Response) => {
  const toppings = await Topping.find({ deleted_at: { $ne: null } });
  res.json(toppings);
};

// Public: fetch a single topping
export const getToppingById = async (req: AuthRequest, res: Response) => {
  const topping = await Topping.findOne({ _id: req.params.id, deleted_at: null });
  if (!topping) return res.status(404).json({ message: 'Topping not found' });
  res.json(topping);
};

// Admin-only: add a new topping option
export const createTopping = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = toppingSchema.parse(req.body);
    const topping = await Topping.create({
      ...parsed,
      created_by: req.user!.user_id,
      last_modified_by: req.user!.user_id,
    });
    res.status(201).json(topping);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating topping', error: err });
  }
};

// Admin-only: update a topping's name/price
export const updateTopping = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = toppingSchema.partial().parse(req.body);
    const topping = await Topping.updateWithUser({ _id: req.params.id }, parsed, req.user!.user_id);
    if (!topping) return res.status(404).json({ message: 'Topping not found' });
    res.json(topping);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating topping', error: err });
  }
};

// Admin-only: soft delete a topping
export const deleteTopping = async (req: AuthRequest, res: Response) => {
  const topping = await Topping.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!topping) return res.status(404).json({ message: 'Topping not found' });
  res.json({ message: 'Topping soft-deleted', topping });
};

// Admin-only: restore a previously deleted topping
export const restoreTopping = async (req: AuthRequest, res: Response) => {
  const topping = await Topping.restore({ _id: req.params.id }, req.user!.user_id);
  if (!topping) return res.status(404).json({ message: 'Topping not found or not deleted' });
  res.json({ message: 'Topping restored', topping });
};