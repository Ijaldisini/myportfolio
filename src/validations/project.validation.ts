import { z } from 'zod';
import { httpUrl } from './http-url';

export const projectSchema = z.object({
  categoryId: z.string().uuid(),

  title: z.string().trim().min(3).max(100),

  slug: z.string().trim().min(3).max(100),

  shortDescription: z.string().trim().min(10).max(255),

  fullDescription: z.string().trim().min(20),

  thumbnailUrl: httpUrl,

  githubUrl: httpUrl.nullable().optional(),

  demoUrl: httpUrl.nullable().optional(),

  architecture: z.string().trim().min(3),

  role: z.string().trim().min(3),

  status: z.enum(['COMPLETED', 'IN_PROGRESS', 'ON_HOLD']),

  lessonsLearned: z.string().trim().min(10),

  startDate: z.string().min(1),

  endDate: z.string().nullable().optional(),

  isFeatured: z.boolean(),

  displayOrder: z.number().int(),

  images: z.array(z.object({ id: z.string().uuid().optional(), imageUrl: httpUrl, caption: z.string().nullable().optional() })).optional(),
  techStackIds: z.array(z.string().uuid()).optional().default([]),
});

export type ProjectInput = z.infer<typeof projectSchema>;
