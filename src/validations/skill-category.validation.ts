import { z } from 'zod';

export const skillCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters.')
    .max(100, 'Category name must be at most 100 characters.'),
});
