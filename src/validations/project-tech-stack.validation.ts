import { z } from 'zod';

export const projectTechStackSchema = z.object({
  projectId: z.string().uuid(),
  techStackId: z.string().uuid(),
});
