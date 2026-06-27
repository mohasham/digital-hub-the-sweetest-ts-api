import { z } from 'zod';

export const toppingSchema = z.object({
  topping_name: z.string().min(1),
  topping_price: z.number().nonnegative(),
});