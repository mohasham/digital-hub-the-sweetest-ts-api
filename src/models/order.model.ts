import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface IOrder extends Document {
  user_id: Types.ObjectId;
  order_date: Date;
  order_status: 'pending' | 'cancelled' | 'completed';
  payment_method?: string;
  total_price: number;
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
}

interface IOrderModel extends Model<IOrder> {
  updateWithUser(filter: any, update: any, userId: any): Promise<IOrder | null>;
  softDelete(filter: any, userId: any): Promise<IOrder | null>;
  restore(filter: any, userId: any): Promise<IOrder | null>;
}

const orderSchema = new Schema<IOrder>({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  order_date: { type: Date, default: Date.now },
  order_status: { type: String, enum: ['pending', 'cancelled', 'completed'], default: 'pending' },
  payment_method: String,
  total_price: { type: Number, required: true },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

orderSchema.plugin(auditPlugin);

export const Order = mongoose.model<IOrder, IOrderModel>('Order', orderSchema);