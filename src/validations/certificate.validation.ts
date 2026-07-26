import { z } from 'zod';

export const certificateSchema = z.object({
  title: z.string().trim().min(3).max(100),

  slug: z.string().trim().min(3).max(100),

  issuer: z.string().trim().min(3).max(100),

  issueDate: z.string(),

  credentialUrl: z.string().url().nullable().optional(),

  certificateImageUrl: z.string().url(),
});
