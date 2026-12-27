import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { managedObjectPath } from '@/lib/managed-storage-url';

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
  return managedObjectPath(url, 'certificates');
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
