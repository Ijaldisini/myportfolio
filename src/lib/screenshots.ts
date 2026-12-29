import { isImageUploadData, readUploadResponse } from './upload-response';
import { UPLOAD_FILE_MAX_BYTES } from './upload-limits';

export function appendFiles(existing: File[], incoming: File[]) {
  const key = (f: File) => JSON.stringify([f.name, f.size, f.lastModified, f.type]);
  const seen = new Set(existing.map(key));
  return incoming.filter(f => {
    if (seen.has(key(f))) return false;
    seen.add(key(f));
    return true;
  });
}

export async function uploadScreenshot(file: File, signal: AbortSignal, send = fetch) {
  signal.throwIfAborted();
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('Choose a PNG, JPEG or WEBP image.');
  if (!file.size || file.size > UPLOAD_FILE_MAX_BYTES) throw new Error('Choose a nonempty image up to 4 MiB.');
  const body = new FormData();
  body.append('file', file);
  const response = await send('/api/upload', {method:'POST', body, signal});
  const result = await readUploadResponse(response, isImageUploadData, 'Screenshot upload failed.');
  signal.throwIfAborted();
  return result.data;
}
