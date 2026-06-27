import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { softDeletePlugin } from '../utils/softDeletePlugin.js';

export interface IReview extends Document {
  user_id: Types.ObjectId;
  item_id: Types.ObjectId;
  review_text: string;
  review_date: Date;
  deleted_at?: Date | null;
}

interface IReviewModel extends Model<IReview> {
  softDelete(filter: any): Promise<IReview | null>;
  restore(filter: any): Promise<IReview | null>;
}

const reviewSchema = new Schema<IReview>({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  item_id: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
  review_text: { type: String, required: true },
  review_date: { type: Date, default: Date.now },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

reviewSchema.index({ user_id: 1, item_id: 1 }, { unique: true });
reviewSchema.plugin(softDeletePlugin);

export const Review = mongoose.model<IReview, IReviewModel>('Review', reviewSchema);