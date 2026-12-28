import { describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { FoodCard } from '../components/FoodCard';
import { useFoodImage } from '../hooks/useFoodImage';
import type { FoodItem } from '../types/food';

jest.mock('../hooks/useFoodImage', () => ({
  useFoodImage: jest.fn(() => ({ data: undefined })),
}));

const item: FoodItem = {
  id: 'food-1',
  user_id: 'user-1',
  name: 'Apples',
  category: 'Fruits',
  quantity: 3,
  unit: 'piece',
  purchase_date: '2026-12-01',
  expiration_date: '2027-01-15',
  storage_location: 'Pantry',
  image_url: null,
  notes: null,
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-01T10:00:00.000Z',
};

describe('FoodCard memoization', () => {
  it('avoids rerendering when the item and callback references are unchanged', async () => {
    const onPress = jest.fn();
    const card = await render(<FoodCard item={item} onPress={onPress} />);

    await card.rerender(<FoodCard item={item} onPress={onPress} />);

    expect(jest.mocked(useFoodImage)).toHaveBeenCalledTimes(1);
    card.unmount();
  });
});
