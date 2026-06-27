import { Response } from 'express';
import { Review } from '../models/review.model.js';
import { Item } from '../models/item.model.js';
import { reviewSchema } from '../validators/review.validator.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';

// Public: list all active reviews, with the reviewer's username and the item populated
export const getReviews = async (_req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ deleted_at: null }).populate('user_id', 'username').populate('item_id');
  res.json(reviews);
};

// Admin-only: view soft-deleted reviews
export const getDeletedReviews = async (_req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ deleted_at: { $ne: null } });
  res.json(reviews);
};

// Public: fetch a single review by ID
export const getReviewById = async (req: AuthRequest, res: Response) => {
  const review = await Review.findOne({ _id: req.params.id, deleted_at: null }).populate('user_id', 'username').populate('item_id');
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json(review);
};

// Create a review — but only if the logged-in user actually owns this item
// AND that item belongs to a completed order. Prevents review spam on items
// never purchased, and the unique index on (user_id, item_id) blocks duplicates.
export const createReview = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = reviewSchema.parse(req.body);
    const userId = req.user!.user_id;

    const item = await Item.findOne({ _id: parsed.item_id, user_id: userId, deleted_at: null }).populate('order_id');
    if (!item) {
      return res.status(403).json({ message: 'You can only review items you have purchased' });
    }
    const order: any = item.order_id;
    if (!order || order.order_status !== 'completed') {
      return res.status(403).json({ message: 'You can only review items from completed orders' });
    }

    const review = await Review.create({ ...parsed, user_id: userId });
    res.status(201).json(review);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    if (err.code === 11000) return res.status(409).json({ message: 'You have already reviewed this item' });
    res.status(500).json({ message: 'Error creating review', error: err });
  }
};

// Update a review's text
export const updateReview = async (req: AuthRequest, res: Response) => {
  try {
    const parsed = reviewSchema.partial().parse(req.body);
    const review = await Review.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      parsed,
      { new: true }
    );
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json(review);
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error updating review', error: err });
  }
};

// Soft delete a review
export const deleteReview = async (req: AuthRequest, res: Response) => {
  const review = await Review.softDelete({ _id: req.params.id });
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json({ message: 'Review soft-deleted', review });
};

// Restore a previously deleted review
export const restoreReview = async (req: AuthRequest, res: Response) => {
  const review = await Review.restore({ _id: req.params.id });
  if (!review) return res.status(404).json({ message: 'Review not found or not deleted' });
  res.json({ message: 'Review restored', review });
};