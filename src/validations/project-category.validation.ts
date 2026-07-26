import { z } from 'zod';

export const projectCategorySchema = z.object({
  name: z.string().min(2).max(50),
});
