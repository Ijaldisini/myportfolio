import { createClient, SupabaseClient } from '@supabase/supabase-js';

const publicSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// Server-only client using SUPABASE_SERVICE_ROLE_KEY.
// Never exposed to client components.
function createServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Server storage upload requires SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

let serviceClient: SupabaseClient | null = null;
function getServiceClient(): SupabaseClient {
  if (!serviceClient) {
    serviceClient = createServiceClient();
  }
  return serviceClient;
}

const bucketByPurpose: Record<string, string> = {
  image: 'portfolio',
  'certificate-image': 'certificates',
};

export async function uploadImage(file: File, extension: string, purpose: string = 'image'): Promise<string> {
  const bucket = bucketByPurpose[purpose] ?? 'portfolio';
  const fileName = `${crypto.randomUUID()}.${extension}`;

  // Admin uploads must use service-role client to bypass RLS.
  const { error } = await getServiceClient().storage
    .from(bucket)
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error('Storage upload failed for bucket %s', bucket);
    throw new Error('Upload failed: ' + (error.message || 'Unknown error'));
  }

  const {
    data: { publicUrl },
  } = getServiceClient().storage.from(bucket).getPublicUrl(fileName);

  return publicUrl;
}

export function extractObjectPath(url: string): string | null {
  try {
    const parsed = new URL(url);
    const configuredUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
    if (parsed.hostname !== configuredUrl.hostname) return null;
    if (!parsed.pathname.startsWith('/storage/v1/object/public/')) return null;
    const match = parsed.pathname.match(/^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (!match) return null;
    const bucket = match[1];
    const objectPath = match[2];
    // Only certificates bucket cleanup
    if (bucket !== 'certificates') return null;
    if (!objectPath || objectPath.startsWith('/')) return null;
    // Reject traversal and suspicious segments
    const segments = objectPath.split('/');
    if (segments.some((seg) => seg === '..' || seg === '.' || seg.includes('\x00') || seg.includes('%00'))) {
      return null;
    }
    return objectPath;
  } catch {
    return null;
  }
}

export async function deleteObject(objectPath: string): Promise<{ success: boolean; error?: string }> {
  // Validate object path is non-empty and safe (no traversal)
  if (!objectPath || objectPath.startsWith('/')) {
    return { success: false, error: 'Invalid or unsafe object path.' };
  }
  const segments = objectPath.split('/');
  if (segments.some((seg) => seg === '..' || seg === '.' || seg.includes('%00'))) {
    return { success: false, error: 'Invalid or unsafe object path.' };
  }

  try {
    const { error } = await getServiceClient().storage
      .from('certificates')
      .remove([objectPath]);

    if (error) {
      console.error('Storage delete failed for path %s', objectPath);
      return { success: false, error: error.message || 'Unknown error' };
    }

    return { success: true };
  } catch (err) {
    console.error('Storage delete failed for path %s', objectPath);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export { publicSupabase };
