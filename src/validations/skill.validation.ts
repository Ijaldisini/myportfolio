import { z } from 'zod';

export const skillSchema = z.object({
  categoryId: z.string().uuid('Please select a valid skill category.'),
  name: z
    .string()
    .trim()
    .min(2, 'Skill name must be at least 2 characters.')
    .max(100, 'Skill name must be at most 100 characters.'),
  iconName: z
    .string()
    .trim()
    .min(2, 'Icon name must be at least 2 characters.')
    .max(100, 'Icon name must be at most 100 characters.'),
});
