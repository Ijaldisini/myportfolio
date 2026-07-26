import { z } from 'zod';

export const aboutSchema = z.object({
  fullName: z.string().min(3),
  headline: z.string().min(3),
  bio: z.string().min(20),
  profileImageUrl: z.string(),
  email: z.email(),
  location: z.string().optional(),
});
