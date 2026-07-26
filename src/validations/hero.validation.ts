import { z } from 'zod';

export const heroSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),

  githubUrl: z.string().url(),
  linkedinUrl: z.string().url(),
  instagramUrl: z.string().url(),

  primaryCta: z.string().min(1),
  secondaryCta: z.string().min(1),

  heroImageUrl: z.string().min(1),
});

export type HeroInput = z.infer<typeof heroSchema>;
export const UpdateHeroSchema = heroSchema.partial();