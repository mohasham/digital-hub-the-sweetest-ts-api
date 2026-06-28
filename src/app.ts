import 'dotenv/config'; // <-- MUST BE LINE 1
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import categoryRoutes from './routes/category.routes.js';
import chocolateRoutes from './routes/chocolate.routes.js';
import sizeRoutes from './routes/size.routes.js';
import toppingRoutes from './routes/topping.routes.js';
import typeRoutes from './routes/type.routes.js';
import orderRoutes from './routes/order.routes.js';
import itemRoutes from './routes/item.routes.js';
import reviewRoutes from './routes/review.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/chocolates', chocolateRoutes);
app.use('/api/sizes', sizeRoutes);
app.use('/api/toppings', toppingRoutes);
app.use('/api/types', typeRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/reviews', reviewRoutes);

app.use(errorHandler);

export default app;