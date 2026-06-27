import { z } from 'zod';

export const reviewSchema = z.object({
  item_id: z.string().min(1),
  review_text: z.string().min(1),
});