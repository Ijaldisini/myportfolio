import { z } from 'zod';
import { httpUrl, imageReference } from './http-url';

export const heroSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),

  githubUrl: httpUrl,
  linkedinUrl: httpUrl,
  instagramUrl: httpUrl,

  primaryCta: z.string().min(1),
  secondaryCta: z.string().min(1),

  heroImageUrl: imageReference,
});

export type HeroInput = z.infer<typeof heroSchema>;
export const UpdateHeroSchema = heroSchema.partial();