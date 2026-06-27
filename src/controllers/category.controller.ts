import { Response } from 'express';
import { Category } from '../models/category.model.js';
import { categorySchema } from '../validators/category.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list all categories that are NOT soft-deleted
export const getCategories = async (_req: AuthRequest, res: Response) => {
  const categories = await Category.find({ deleted_at: null });
  res.json(categories);
};

// Admin-only: view the "trash" — categories that HAVE been soft-deleted,
// so an admin can decide whether to restore them
export const getDeletedCategories = async (_req: AuthRequest, res: Response) => {
  const categories = await Category.find({ deleted_at: { $ne: null } });
  res.json(categories);
};

// Public: fetch one category by ID (only if not deleted)
export const getCategoryById = async (req: AuthRequest, res: Response) => {
  const category = await Category.findOne({ _id: req.params.id, deleted_at: null });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(category);
};

// Admin-only: create a category, stamping who created/last touched it
export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = categorySchema.parse(req.body);
    const category = await Category.create({
      ...parsed,
      created_by: req.user!.user_id,
      last_modified_by: req.user!.user_id,
    });
    res.status(201).json(category);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating category', error: err });
  }
};

// Admin-only: update a category. updateWithUser is a static helper (defined
// via auditPlugin) that automatically sets last_modified_by and skips soft-deleted docs
export const updateCategory = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = categorySchema.partial().parse(req.body);
    const category = await Category.updateWithUser({ _id: req.params.id }, parsed, req.user!.user_id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating category', error: err });
  }
};

// Admin-only: soft delete — sets deleted_at instead of removing the document
export const deleteCategory = async (req: AuthRequest, res: Response) => {
  const category = await Category.softDelete({ _id: req.params.id }, req.user!.user_id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json({ message: 'Category soft-deleted', category });
};

// Admin-only: undo a soft delete — clears deleted_at
export const restoreCategory = async (req: AuthRequest, res: Response) => {
  const category = await Category.restore({ _id: req.params.id }, req.user!.user_id);
  if (!category) return res.status(404).json({ message: 'Category not found or not deleted' });
  res.json({ message: 'Category restored', category });
};