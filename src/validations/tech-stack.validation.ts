import { z } from 'zod';

export const techStackSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(2).max(50),
  iconName: z.string().optional(),
});
