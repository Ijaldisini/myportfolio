import { z } from 'zod';

const headerSafe = (value: string) => !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(value);

export const contactSchema = z.object({
  name: z.string().refine(headerSafe).pipe(z.string().trim().min(1).max(100)),
  email: z.string().refine(headerSafe).pipe(z.string().trim().max(254).email()),
  message: z.string().trim().min(1).max(4000),
});
