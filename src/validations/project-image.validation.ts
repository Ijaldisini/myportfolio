import { z } from 'zod';

export const projectImageSchema = z.object({
  projectId: z.string().uuid(),

  imageUrl: z.string().url(),

  caption: z.string().nullable().optional(),

  displayOrder: z.number().min(1),
});
