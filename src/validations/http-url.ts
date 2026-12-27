import { z } from 'zod';

export function isValidHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export const httpUrl = z.string().url().refine(isValidHttpUrl, 'URL must use HTTP or HTTPS.');

export const imageReference = z.string().refine((value) =>
  isValidHttpUrl(value) || /^\/(?![/\\])/u.test(value) && !/[\\\u0000-\u0020]/u.test(value),
'Image must use an HTTP(S) URL or a local path.');
