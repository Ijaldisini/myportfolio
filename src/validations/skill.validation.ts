import { z } from 'zod';

export const skillSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(2).max(100),
  iconName: z.string().trim().min(2).max(100),
});
