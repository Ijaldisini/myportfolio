import { z } from 'zod';

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
});
