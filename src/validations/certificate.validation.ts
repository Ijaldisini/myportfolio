import { z } from 'zod';

export const certificateSchema = z.object({
  title: z.string().trim().min(3).max(100),

  slug: z.string().trim().min(3).max(100),

  issuer: z.string().trim().min(3).max(100),

  issueDate: z.string().date(),

  certificateImageUrl: z.string().url(),
});
