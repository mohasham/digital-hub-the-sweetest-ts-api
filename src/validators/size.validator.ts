import { z } from 'zod';

export const sizeSchema = z.object({
  size_name: z.string().min(1),
  size_price: z.number().nonnegative(),
});