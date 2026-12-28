import { supabase } from './supabase';
import type { FoodInput, FoodItem } from '../types/food';

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

export async function getFoods(): Promise<FoodItem[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('food_items')
    .select('*')
    .order('expiration_date', { ascending: true });
  if (error) throw error;
  return data as FoodItem[];
}

export async function getFood(id: string): Promise<FoodItem> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('food_items')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as FoodItem;
}

export async function createFood(input: FoodInput): Promise<FoodItem> {
  const client = requireSupabase();
  const { data: sessionData } = await client.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Please sign in again.');

  const { data, error } = await client
    .from('food_items')
    .insert({ ...input, user_id: userId })
    .select('*')
    .single();
  if (error) throw error;
  return data as FoodItem;
}

export async function updateFood(id: string, input: Partial<FoodInput>): Promise<FoodItem> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('food_items')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as FoodItem;
}

export async function deleteFood(id: string): Promise<void> {
  const client = requireSupabase();
  const { data: item, error: lookupError } = await client
    .from('food_items')
    .select('image_url')
    .eq('id', id)
    .maybeSingle();
  if (lookupError) throw lookupError;

  const { error } = await client.from('food_items').delete().eq('id', id);
  if (error) throw error;

  if (item?.image_url) {
    const { error: imageError } = await client.storage
      .from('food-images')
      .remove([item.image_url]);
    if (imageError) {
      throw new Error(`Food was deleted, but its photo could not be removed: ${imageError.message}`);
    }
  }
}
