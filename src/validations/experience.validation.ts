import { z } from 'zod';

export const experienceSchema = z.object({
  title: z.string().min(3),

  company: z.string().min(2),

  employmentType: z.string().optional(),

  location: z.string().optional(),

  startDate: z.string(),

  endDate: z.string().optional(),

  isCurrent: z.boolean(),

  description: z.string().min(10),
});
