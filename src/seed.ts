import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { connectDB } from './config/db.js';
import { User } from './models/user.model.js';
import { Category } from './models/category.model.js';
import { Chocolate } from './models/chocolate.model.js';
import { Size } from './models/size.model.js';
import { Topping } from './models/topping.model.js';
import { ProductType } from './models/type.model.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET as string;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set in .env — cannot generate tokens without it');
}

const seed = async () => {
  await connectDB();

  console.log('Seeding (upsert mode — safe to re-run, no duplicates)...');

  // ---------------- USERS ----------------
  let admin = await User.findOne({ email: 'admin@sweetest.com' });
  if (!admin) {
    admin = await User.create({
      username: 'admin',
      email: 'admin@sweetest.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Created admin');
  } else {
    console.log('Admin already exists, skipping');
  }

  let customer = await User.findOne({ email: 'sara@example.com' });
  if (!customer) {
    customer = await User.create({
      username: 'sara_k',
      email: 'sara@example.com',
      password: '123456',
      phone: '03123456',
      address: 'Sidon, Lebanon',
      role: 'customer',
    });
    console.log('Created customer');
  } else {
    console.log('Customer already exists, skipping');
  }

  // ---------------- CATALOG (upsert by unique field) ----------------
  const category = await Category.findOneAndUpdate(
    { category_name: 'Cakes' },
    {
      category_name: 'Cakes',
      category_description: 'Freshly baked cakes',
      category_image: 'cakes.jpg',
      created_by: admin._id,
      last_modified_by: admin._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const chocolate = await Chocolate.findOneAndUpdate(
    { chocolate_name: 'Dark Chocolate' },
    {
      chocolate_name: 'Dark Chocolate',
      chocolate_price: 50,
      created_by: admin._id,
      last_modified_by: admin._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const size = await Size.findOneAndUpdate(
    { size_name: 'Medium' },
    {
      size_name: 'Medium',
      size_price: 25,
      created_by: admin._id,
      last_modified_by: admin._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const topping = await Topping.findOneAndUpdate(
    { topping_name: 'Strawberries' },
    {
      topping_name: 'Strawberries',
      topping_price: 30,
      created_by: admin._id,
      last_modified_by: admin._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const type = await ProductType.findOneAndUpdate(
    { type_name: 'Chocolate Fudge Cake' },
    {
      category_id: category._id,
      type_name: 'Chocolate Fudge Cake',
      type_price: 200,
      created_by: admin._id,
      last_modified_by: admin._id,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // ---------------- GENERATE READY-TO-USE TOKENS ----------------
  const adminToken = jwt.sign(
    { user_id: admin._id, role: admin.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const customerToken = jwt.sign(
    { user_id: customer._id, role: customer.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  console.log('\n✅ Seed complete (no duplicates created on re-run)\n');

  console.log('--- COPY THESE INTO YOUR POSTMAN ENVIRONMENT ---\n');
  console.log('admin_token   =', adminToken);
  console.log('customer_token=', customerToken);
  console.log('category_id   =', category._id.toString());
  console.log('chocolate_id  =', chocolate._id.toString());
  console.log('size_id       =', size._id.toString());
  console.log('topping_id    =', topping._id.toString());
  console.log('type_id       =', type._id.toString());

  console.log('\n--- LOGIN CREDENTIALS (if you want to test login itself) ---\n');
  console.log('admin login   = admin@sweetest.com / admin123');
  console.log('customer login= sara@example.com / 123456');

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
