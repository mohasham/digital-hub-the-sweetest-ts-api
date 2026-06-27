import { Response } from 'express';
import { Chocolate } from '../models/chocolate.model.js';
import { chocolateSchema } from '../validators/chocolate.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list all active chocolate flavors (the customization menu)
export const getChocolates = async (_req: AuthRequest, res: Response) => {
  const chocolates = await Chocolate.find({ deleted_at: null });
  res.json(chocolates);
};

// Admin-only: view soft-deleted chocolate flavors
export const getDeletedChocolates = async (_req: AuthRequest, res: Response) => {
  const chocolates = await Chocolate.find({ deleted_at: { $ne: null } });
  res.json(chocolates);
};

// Public: fetch a single chocolate flavor by ID
export const getChocolateById = async (req: AuthRequest, res: Response) => {
  const chocolate = await Chocolate.findOne({ _id: req.params.id, deleted_at: null });
  if (!chocolate) return res.status(404).json({ message: 'Chocolate not found' });
  res.json(chocolate);
};

// Admin-only: add a new chocolate flavor option
export const createChocolate = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = chocolateSchema.parse(req.body);
    const chocolate = await Chocolate.create({
      ...parsed,
      created_by: req.user!.user_id,
      last_modified_by: req.user!.user_id,
    });
    res.status(201).json(chocolate);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating chocolate', error: err });
  }
};

// Admin-only: update a chocolate flavor's name/price
export const updateChocolate = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = chocolateSchema.partial().parse(req.body);
    const chocolate = await Chocolate.updateWithUser({ _id: req.params.id }, parsed, req.user!.user_id);
    if (!chocolate) return res.status(404).json({ message: 'Chocolate not found' });
    res.json(chocolate);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating chocolate', error: err });
  }
};

// Admin-only: soft delete a chocolate flavor (e.g. discontinued)
export const deleteChocolate = async (req: AuthRequest, res: Response) => {
  const chocolate = await Chocolate.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!chocolate) return res.status(404).json({ message: 'Chocolate not found' });
  res.json({ message: 'Chocolate soft-deleted', chocolate });
};

// Admin-only: bring back a discontinued chocolate flavor
export const restoreChocolate = async (req: AuthRequest, res: Response) => {
  const chocolate = await Chocolate.restore({ _id: req.params.id }, req.user!.user_id);
  if (!chocolate) return res.status(404).json({ message: 'Chocolate not found or not deleted' });
  res.json({ message: 'Chocolate restored', chocolate });
};