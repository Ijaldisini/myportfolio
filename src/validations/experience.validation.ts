import { z } from 'zod';

const isValidIsoDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const optionalTrimmedString = (max: number, label: string) =>
  z.preprocess(
    (value) => {
      if (typeof value !== 'string') return value;
      const trimmed = value.trim();
      return trimmed === '' ? null : trimmed;
    },
    z.string().max(max, `${label} must be at most ${max} characters.`).nullable().optional(),
  );

const optionalDateString = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  },
  z
    .string()
    .refine(isValidIsoDate, 'Enter a valid end date (YYYY-MM-DD).')
    .nullable()
    .optional(),
);

export const experienceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Position / job title must be at least 3 characters.')
      .max(120, 'Position / job title must be at most 120 characters.'),

    company: z
      .string()
      .trim()
      .min(2, 'Company must be at least 2 characters.')
      .max(120, 'Company must be at most 120 characters.'),

    employmentType: optionalTrimmedString(80, 'Employment type'),

    location: optionalTrimmedString(120, 'Location'),

    startDate: z
      .string()
      .trim()
      .min(1, 'Start date is required.')
      .refine(isValidIsoDate, 'Enter a valid start date (YYYY-MM-DD).'),

    endDate: optionalDateString,

    isCurrent: z.boolean(),

    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters.')
      .max(5000, 'Description must be at most 5000 characters.'),
  })
  .superRefine((data, ctx) => {
    if (!data.isCurrent && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date cannot be earlier than start date.',
      });
    }
  });
