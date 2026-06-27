import { z } from 'zod';

export const categorySchema = z.object({
  category_name: z.string().min(1),
  category_description: z.string().optional(),
  category_image: z.string().optional(),
});