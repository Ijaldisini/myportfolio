import { z } from 'zod';

export const cvSchema = z.object({
  fileName: z.string().min(1),

  fileUrl: z.string().url(),

  fileSize: z.bigint(),
});
