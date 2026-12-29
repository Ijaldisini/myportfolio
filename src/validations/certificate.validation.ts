import { z } from 'zod';
import { httpUrl } from './http-url';
import { managedObjectPath } from '@/lib/managed-storage-url';

export const certificateSchema = z.object({
  title: z.string().trim().min(3).max(100),

  slug: z.string().trim().min(3).max(100),

  issuer: z.string().trim().min(3).max(100),

  issueDate: z.string().date(),

  certificateImageUrl: httpUrl.refine((url) => managedObjectPath(url, 'certificates') !== null, 'Invalid certificate storage URL.'),
});
