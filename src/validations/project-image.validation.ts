import { z } from 'zod';
import { httpUrl } from './http-url';

export const projectImageSchema = z.object({
  projectId: z.string().uuid(),

  imageUrl: httpUrl,

  caption: z.string().nullable().optional(),

  displayOrder: z.number().min(1),
});
