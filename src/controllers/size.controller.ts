import { Response } from 'express';
import { Size } from '../models/size.model.js';
import { sizeSchema } from '../validators/size.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list active size options
export const getSizes = async (_req: AuthRequest, res: Response) => {
  const sizes = await Size.find({ deleted_at: null });
  res.json(sizes);
};

// Admin-only: view soft-deleted sizes
export const getDeletedSizes = async (_req: AuthRequest, res: Response) => {
  const sizes = await Size.find({ deleted_at: { $ne: null } });
  res.json(sizes);
};

// Public: fetch a single size option
export const getSizeById = async (req: AuthRequest, res: Response) => {
  const size = await Size.findOne({ _id: req.params.id, deleted_at: null });
  if (!size) return res.status(404).json({ message: 'Size not found' });
  res.json(size);
};

// Admin-only: add a new size option
export const createSize = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = sizeSchema.parse(req.body);
    const size = await Size.create({
      ...parsed,
      created_by: req.user!.user_id,
      last_modified_by: req.user!.user_id,
    });
    res.status(201).json(size);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating size', error: err });
  }
};

// Admin-only: update a size's name/price
export const updateSize = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = sizeSchema.partial().parse(req.body);
    const size = await Size.updateWithUser({ _id: req.params.id }, parsed, req.user!.user_id);
    if (!size) return res.status(404).json({ message: 'Size not found' });
    res.json(size);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating size', error: err });
  }
};

// Admin-only: soft delete a size option
export const deleteSize = async (req: AuthRequest, res: Response) => {
  const size = await Size.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!size) return res.status(404).json({ message: 'Size not found' });
  res.json({ message: 'Size soft-deleted', size });
};

// Admin-only: restore a previously deleted size
export const restoreSize = async (req: AuthRequest, res: Response) => {
  const size = await Size.restore({ _id: req.params.id }, req.user!.user_id);
  if (!size) return res.status(404).json({ message: 'Size not found or not deleted' });
  res.json({ message: 'Size restored', size });
};