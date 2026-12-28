export type FoodCategory =
  | 'Fruits'
  | 'Vegetables'
  | 'Meat'
  | 'Seafood'
  | 'Dairy'
  | 'Beverages'
  | 'Snacks'
  | 'Canned Goods'
  | 'Others';

export type FoodUnit =
  | 'piece'
  | 'pack'
  | 'kg'
  | 'g'
  | 'liter'
  | 'ml'
  | 'bottle'
  | 'can';

export type ExpirationStatus = 'Fresh' | 'Expiring Soon' | 'Expired';

export interface FoodItem {
  id: string;
  user_id: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: FoodUnit;
  purchase_date: string;
  expiration_date: string;
  storage_location: string;
  image_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoodInput {
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: FoodUnit;
  purchase_date: string;
  expiration_date: string;
  storage_location: string;
  image_url?: string | null;
  notes?: string | null;
}
