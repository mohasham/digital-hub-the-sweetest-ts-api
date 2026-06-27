import mongoose, { Schema, Document, Types, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { auditPlugin } from '../utils/auditPlugin.js';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'admin';
  last_modified_by?: Types.ObjectId;
  deleted_at?: Date | null;
  comparePassword(candidate: string): Promise<boolean>;
}

interface IUserModel extends Model<IUser> {
  updateWithUser(filter: any, update: any, userId: any): Promise<IUser | null>;
  softDelete(filter: any, userId: any): Promise<IUser | null>;
  restore(filter: any, userId: any): Promise<IUser | null>;
}

const userSchema = new Schema<IUser>({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  address: String,
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  last_modified_by: { type: Schema.Types.ObjectId, ref: 'User' },
  deleted_at: { type: Date, default: null },
}, { timestamps: true });

// Automatically hash the password whenever it's set or changed
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Instance method to check a plain-text password against the stored hash
userSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

userSchema.plugin(auditPlugin);

export const User = mongoose.model<IUser, IUserModel>('User', userSchema);