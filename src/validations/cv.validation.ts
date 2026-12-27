import { z } from 'zod';
import { httpUrl } from './http-url';
import { managedObjectPath } from '@/lib/managed-storage-url';

export const cvUploadSchema = z.object({
  fileName: z.string().trim().min(1, 'File name is required.'),
  fileUrl: z.string().trim().pipe(httpUrl).refine((url) => managedObjectPath(url, 'cv') !== null, 'Invalid CV storage URL.'),
  fileSize: z.number().int().nonnegative('File size must be a non-negative integer.'),
});

export const cvDeleteSchema = z.object({
  id: z.string().uuid(),
});
