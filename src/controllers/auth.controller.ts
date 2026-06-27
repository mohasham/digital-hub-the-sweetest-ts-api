import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { signupSchema, loginSchema } from '../validators/auth.validator.js';

const JWT_SECRET = process.env.JWT_SECRET as string;

// Customer self-registration. Password hashing happens automatically
// via the pre('save') hook defined on the User model — never hash here.
export const signup = async (req: Request, res: Response) => {
  try {
    const parsed = signupSchema.parse(req.body);

    // prevent duplicate accounts (ignore soft-deleted users so a freed-up email can be reused)
    const existing = await User.findOne({ email: parsed.email, deleted_at: null });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({ ...parsed, role: 'customer' });
    res.status(201).json({ message: 'Customer registered successfully', user_id: user._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error signing up', error: err });
  }
};

// Customer login — only matches users with role 'customer', so an admin
// account can never log in through this endpoint.
export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await User.findOne({ email: parsed.email, role: 'customer', deleted_at: null });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    // comparePassword is an instance method defined on the User model
    const match = await user.comparePassword(parsed.password);
    if (!match) return res.status(401).json({ message: 'Invalid email or password' });

    const token = jwt.sign({ user_id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error logging in', error: err });
  }
};

// Creates a new admin account. Protected at the route level by
// verifyToken + requireAdmin — only an already-authenticated admin can call this.
export const createAdmin = async (req: Request, res: Response) => {
  try {
    const parsed = signupSchema.parse(req.body);
    const existing = await User.findOne({ email: parsed.email, deleted_at: null });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const admin = await User.create({ ...parsed, role: 'admin' });
    res.status(201).json({ message: 'Admin created successfully', user_id: admin._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error creating admin', error: err });
  }
};

// Admin login — only matches role 'admin', so a customer account can
// never authenticate as an admin even if they know this endpoint exists.
export const adminLogin = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const admin = await User.findOne({ email: parsed.email, role: 'admin', deleted_at: null });
    if (!admin) return res.status(401).json({ message: 'Invalid admin credentials' });

    const match = await admin.comparePassword(parsed.password);
    if (!match) return res.status(401).json({ message: 'Invalid admin credentials' });

    const token = jwt.sign({ user_id: admin._id, role: admin.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      message: 'Admin login successful',
      token,
      admin: { id: admin._id, username: admin.username, email: admin.email, role: admin.role },
    });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ message: 'Validation failed', errors: err.errors });
    res.status(500).json({ message: 'Error logging in as admin', error: err });
  }
};