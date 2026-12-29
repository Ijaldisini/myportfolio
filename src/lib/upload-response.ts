export function isImageUploadData(data: unknown): data is string {
  return typeof data === 'string' && URL.canParse(data) && ['http:', 'https:'].includes(new URL(data).protocol);
}

export function isCvUploadData(data: unknown): data is { id: string } {
  return typeof data === 'object' && data !== null && 'id' in data && typeof data.id === 'string' && data.id.trim() !== '';
}

export async function readUploadResponse<T>(response: Response, valid: (data: unknown) => data is T, fallback: string) {
  const result: { success?: unknown; data?: unknown; message?: unknown; warning?: unknown } | null = await response.json().catch(() => null);
  if (response.status === 413) throw new Error('Upload is too large. Maximum file size is 4 MiB.');
  if (!response.ok || result?.success !== true || !valid(result.data)) {
    throw new Error(!response.ok && typeof result?.message === 'string' ? result.message : fallback);
  }
  return { data: result.data, warning: typeof result.warning === 'string' ? result.warning : undefined };
}
