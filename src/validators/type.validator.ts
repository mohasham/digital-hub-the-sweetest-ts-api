import { z } from 'zod';

export const typeSchema = z.object({
  category_id: z.string().min(1),
  type_name: z.string().min(1),
  type_price: z.number().nonnegative(),
  type_image: z.string().optional(),
});