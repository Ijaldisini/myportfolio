import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.slice(0, 20));

export async function uploadImage(file: File) {
  const fileName = `${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from('portfolio')
    .upload(fileName, file, {
      upsert: true,
    });

  console.log(error);

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('portfolio').getPublicUrl(fileName);

  return publicUrl;
}
