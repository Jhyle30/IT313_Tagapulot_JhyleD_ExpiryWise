import { describe, expect, it } from '@jest/globals';
import { foodSchema } from '../schemas/foodSchema';

const validFood = {
  name: 'Apples',
  category: 'Fruits',
  quantity: '2',
  unit: 'piece',
  purchase_date: '2026-12-01',
  expiration_date: '2027-01-01',
  storage_location: 'Pantry',
  notes: '',
};

describe('food form validation', () => {
  it('trims text and converts a valid quantity to a number', () => {
    const result = foodSchema.parse({ ...validFood, name: '  Apples  ' });
    expect(result.name).toBe('Apples');
    expect(result.quantity).toBe(2);
  });

  it('rejects impossible dates and non-positive quantities', () => {
    expect(foodSchema.safeParse({ ...validFood, expiration_date: '2026-02-30' }).success).toBe(false);
    expect(foodSchema.safeParse({ ...validFood, quantity: '0' }).success).toBe(false);
  });
});
