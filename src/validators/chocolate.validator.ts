import { z } from 'zod';

export const chocolateSchema = z.object({
  chocolate_name: z.string().min(1),
  chocolate_price: z.number().nonnegative(),
});