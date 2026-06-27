import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface ITopping extends Document {
  topping_name: string;
  topping_price: number;
  created_by?: Types.ObjectId;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface IToppingModel extends Model<ITopping> {
  updateWithUser(filter: any, update: any, userId: any): Promise<ITopping | null>;
  softDelete(filter: any, userId: any): Promise<ITopping | null>;
  restore(filter: any, userId: any): Promise<ITopping | null>;
}

const toppingSchema = new Schema<ITopping>({
  topping_name: { type: String, required: true, unique: true },
  topping_price: { type: Number, required: true },
  created_by: { type: Schema.Types.ObjectId, ref: 'User' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

toppingSchema.plugin(auditPlugin);

export const Topping = mongoose.model<ITopping, IToppingModel>('Topping', toppingSchema);