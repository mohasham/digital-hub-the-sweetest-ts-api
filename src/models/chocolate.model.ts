import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface IChocolate extends Document {
  chocolate_name: string;
  chocolate_price: number;
  created_by?: Types.ObjectId;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface IChocolateModel extends Model<IChocolate> {
  updateWithUser(filter: any, update: any, userId: any): Promise<IChocolate | null>;
  softDelete(filter: any, userId: any): Promise<IChocolate | null>;
  restore(filter: any, userId: any): Promise<IChocolate | null>;
}

const chocolateSchema = new Schema<IChocolate>({
  chocolate_name: { type: String, required: true, unique: true },
  chocolate_price: { type: Number, required: true },
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

chocolateSchema.plugin(auditPlugin);

export const Chocolate = mongoose.model<IChocolate, IChocolateModel>('Chocolate', chocolateSchema);