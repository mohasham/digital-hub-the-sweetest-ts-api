import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface ISize extends Document {
  size_name: string;
  size_price: number;
  created_by?: Types.ObjectId;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface ISizeModel extends Model<ISize> {
  updateWithUser(filter: any, update: any, userId: any): Promise<ISize | null>;
  softDelete(filter: any, userId: any): Promise<ISize | null>;
  restore(filter: any, userId: any): Promise<ISize | null>;
}

const sizeSchema = new Schema<ISize>({
  size_name: { type: String, required: true, unique: true },
  size_price: { type: Number, required: true },
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

sizeSchema.plugin(auditPlugin);

export const Size = mongoose.model<ISize, ISizeModel>('Size', sizeSchema);