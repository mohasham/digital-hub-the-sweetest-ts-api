import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import { softDeletePlugin } from '../utils/softDeletePlugin.js';

export interface IItem extends Document {
  user_id: Types.ObjectId;
  order_id?: Types.ObjectId | null;
  type_id: Types.ObjectId;
  size_id?: Types.ObjectId;
  chocolate_id?: Types.ObjectId;
  topping_id?: Types.ObjectId;
  quantity: number;
  item_price: number;
  item_status: 'pending' | 'cancelled' | 'completed';
  deleted_at?: Date | null;
}

interface IItemModel extends Model<IItem> {
  softDelete(filter: any): Promise<IItem | null>;
  restore(filter: any): Promise<IItem | null>;
}

const itemSchema = new Schema<IItem>({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  order_id: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
  type_id: { type: Schema.Types.ObjectId, ref: 'Type', required: true },
  size_id: { type: Schema.Types.ObjectId, ref: 'Size' },
  chocolate_id: { type: Schema.Types.ObjectId, ref: 'Chocolate' },
  topping_id: { type: Schema.Types.ObjectId, ref: 'Topping' },
  quantity: { type: Number, required: true, default: 1 },
  item_price: { type: Number, required: true },
  item_status: { type: String, enum: ['pending', 'cancelled', 'completed'], default: 'pending' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

itemSchema.plugin(softDeletePlugin);

export const Item = mongoose.model<IItem, IItemModel>('Item', itemSchema);