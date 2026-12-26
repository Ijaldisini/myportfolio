import { z } from 'zod';

export const cvUploadSchema = z.object({
  fileName: z.string().trim().min(1, 'File name is required.'),
  fileUrl: z.string().trim().url('Invalid file URL.'),
  fileSize: z.number().int().nonnegative('File size must be a non-negative integer.'),
});

export const cvDeleteSchema = z.object({
  id: z.string().uuid(),
});
