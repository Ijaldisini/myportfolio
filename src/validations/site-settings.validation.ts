import { z } from 'zod';

const isValidHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const toNullableTrimmed = (value: unknown) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

const optionalTrimmedString = (max: number, label: string) =>
  z.preprocess(
    toNullableTrimmed,
    z
      .string()
      .max(max, `${label} must be at most ${max} characters.`)
      .nullable()
      .optional(),
  );

const optionalUrl = (label: string) =>
  z.preprocess(
    toNullableTrimmed,
    z
      .string()
      .url(`${label} must be a valid URL.`)
      .refine(isValidHttpUrl, `${label} must start with http:// or https://.`)
      .nullable()
      .optional(),
  );

const optionalEmail = z.preprocess(
  toNullableTrimmed,
  z.string().email('Valid email required.').nullable().optional(),
);

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(1, 'Brand name is required.').max(100),
  tagline: z.string().trim().min(1, 'Tagline is required.').max(200),
  description: optionalTrimmedString(500, 'Description'),
  email: optionalEmail,
  instagramUrl: optionalUrl('Instagram URL'),
  linkedinUrl: optionalUrl('LinkedIn URL'),
  githubUrl: optionalUrl('GitHub URL'),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export const UpdateSiteSettingsSchema = siteSettingsSchema.partial();
