import { supabase } from '@/lib/supabase';

// Upload a profile image to Supabase Storage and return the public URL
export async function uploadProfileImage(uri: string, userId: string): Promise<string> {
  // Derive extension from uri if possible; default to jpg
  const extMatch = uri.split('?')[0].split('#')[0].split('.');
  const ext = extMatch.length > 1 ? extMatch.pop()!.toLowerCase() : 'jpg';
  const fileName = `${userId}-${Date.now()}.${ext}`;
  const filePath = `profile-pictures/${fileName}`;

  // Convert local file URI to Blob for upload
  const res = await fetch(uri);
  const blob = await res.blob();

  const { error: uploadError } = await supabase.storage
    .from('profile-pictures')
    .upload(filePath, blob, {
      cacheControl: '3600',
      upsert: true,
      contentType: blob.type || `image/${ext}`,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('profile-pictures').getPublicUrl(filePath);
  if (!data || !data.publicUrl) throw new Error('Failed to get public URL for uploaded image');
  return data.publicUrl;
}
