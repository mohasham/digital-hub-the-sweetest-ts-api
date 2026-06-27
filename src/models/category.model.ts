import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface ICategory extends Document {
  category_name: string;
  category_description?: string;
  category_image?: string;
  created_by?: Types.ObjectId;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface ICategoryModel extends Model<ICategory> {
  updateWithUser(filter: any, update: any, userId: any): Promise<ICategory | null>;
  softDelete(filter: any, userId: any): Promise<ICategory | null>;
  restore(filter: any, userId: any): Promise<ICategory | null>;
}

const categorySchema = new Schema<ICategory>({
  category_name: { type: String, required: true, unique: true },
  category_description: String,
  category_image: String,
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

categorySchema.plugin(auditPlugin);

export const Category = mongoose.model<ICategory, ICategoryModel>('Category', categorySchema);