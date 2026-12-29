import { z } from 'zod';
import { imageReference } from './http-url';

export const aboutSchema = z.object({
  fullName: z.string().min(3),
  headline: z.string().min(3),
  bio: z.string().min(20),
  profileImageUrl: imageReference.or(z.literal('')),
  email: z.email(),
  location: z.string().optional(),
});
