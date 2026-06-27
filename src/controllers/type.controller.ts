import { Response } from 'express';
import { ProductType } from '../models/type.model.js';
import { typeSchema } from '../validators/type.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list active product types, with their parent category populated
export const getTypes = async (_req: AuthRequest, res: Response) => {
  const types = await ProductType.find({ deleted_at: null }).populate('category_id');
  res.json(types);
};

// Admin-only: view soft-deleted types
export const getDeletedTypes = async (_req: AuthRequest, res: Response) => {
  const types = await ProductType.find({ deleted_at: { $ne: null } });
  res.json(types);
};

// Public: fetch one product type by ID
export const getTypeById = async (req: AuthRequest, res: Response) => {
  const type = await ProductType.findOne({ _id: req.params.id, deleted_at: null }).populate('category_id');
  if (!type) return res.status(404).json({ message: 'Type not found' });
  res.json(type);
};

// Admin-only: add a new product type under a category
export const createType = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = typeSchema.parse(req.body);
    const type = await ProductType.create({
      ...parsed,
      created_by: req.user!.user_id,
      last_modified_by: req.user!.user_id,
    });
    res.status(201).json(type);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating type', error: err });
  }
};

// Admin-only: update a product type's details
export const updateType = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = typeSchema.partial().parse(req.body);
    const type = await ProductType.updateWithUser({ _id: req.params.id }, parsed, req.user!.user_id);
    if (!type) return res.status(404).json({ message: 'Type not found' });
    res.json(type);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating type', error: err });
  }
};

// Admin-only: soft delete a product type (e.g. discontinued cake/cookie)
export const deleteType = async (req: AuthRequest, res: Response) => {
  const type = await ProductType.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!type) return res.status(404).json({ message: 'Type not found' });
  res.json({ message: 'Type soft-deleted', type });
};

// Admin-only: restore a previously deleted product type
export const restoreType = async (req: AuthRequest, res: Response) => {
  const type = await ProductType.restore({ _id: req.params.id }, req.user!.user_id);
  if (!type) return res.status(404).json({ message: 'Type not found or not deleted' });
  res.json({ message: 'Type restored', type });
};