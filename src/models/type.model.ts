import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface IType extends Document {
  category_id: Types.ObjectId;
  type_name: string;
  type_price: number;
  type_image?: string;
  created_by?: Types.ObjectId;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface ITypeModel extends Model<IType> {
  updateWithUser(filter: any, update: any, userId: any): Promise<IType | null>;
  softDelete(filter: any, userId: any): Promise<IType | null>;
  restore(filter: any, userId: any): Promise<IType | null>;
}

const typeSchema = new Schema<IType>({
  category_id: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  type_name: { type: String, required: true },
  type_price: { type: Number, required: true },
  type_image: String,
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

typeSchema.plugin(auditPlugin);

export const ProductType = mongoose.model<IType, ITypeModel>('Type', typeSchema);