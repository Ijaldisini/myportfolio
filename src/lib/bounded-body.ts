export class BodyError extends Error {
  constructor(readonly status: 400 | 413) {
    super(status === 413 ? 'Request body is too large.' : 'Invalid request body.');
  }
}

async function readBody(request: Request, limit: number) {
  const length = request.headers.get('content-length');
  if (length && /^\d+$/.test(length) && Number(length) > limit) throw new BodyError(413);
  const reader = request.body?.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let total = 0;
  if (reader) {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > limit) {
          void reader.cancel().catch(() => {});
          throw new BodyError(413);
        }
        chunks.push(new Uint8Array(value));
      }
    } catch (error) {
      throw error instanceof BodyError ? error : new BodyError(400);
    } finally {
      reader.releaseLock();
    }
  }
  return new Response(new Blob(chunks), { headers: request.headers });
}

export async function boundedJson(request: Request, limit: number): Promise<unknown> {
  const body = await readBody(request, limit);
  try { return await body.json(); } catch { throw new BodyError(400); }
}

export async function boundedFormData(request: Request, limit: number): Promise<FormData> {
  const body = await readBody(request, limit);
  try { return await body.formData(); } catch { throw new BodyError(400); }
}
