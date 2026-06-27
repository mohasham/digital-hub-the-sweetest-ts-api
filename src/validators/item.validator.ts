import { z } from 'zod';

export const itemSchema = z.object({
  type_id: z.string().min(1),
  size_id: z.string().optional(),
  chocolate_id: z.string().optional(),
  topping_id: z.string().optional(),
  quantity: z.number().int().positive().default(1),
});