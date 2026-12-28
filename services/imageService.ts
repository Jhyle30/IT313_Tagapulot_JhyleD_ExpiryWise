import { supabase } from './supabase';

export async function uploadFoodImage(uri: string) {
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Please sign in again before uploading an image.');

  const response = await fetch(uri);
  if (!response.ok) throw new Error('Could not read the selected image.');
  const contentType = response.headers.get('content-type') ?? 'image/jpeg';
  if (!contentType.startsWith('image/')) throw new Error('Choose a valid image file.');
  const fileExtension = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExtension}`;

  const { error: uploadError } = await supabase.storage
    .from('food-images')
    .upload(filePath, await response.arrayBuffer(), {
      contentType,
      upsert: false,
    });
  if (uploadError) throw uploadError;

  return filePath;
}

export async function getFoodImageUrl(filePath: string) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.storage
    .from('food-images')
    .createSignedUrl(filePath, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}

export async function removeFoodImage(filePath: string) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.storage.from('food-images').remove([filePath]);
  if (error) throw error;
}
