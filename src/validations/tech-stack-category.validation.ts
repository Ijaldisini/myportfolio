import { z } from 'zod';

export const techStackCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(50),
});
