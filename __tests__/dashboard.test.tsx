import { describe, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import DashboardScreen from '../app/(tabs)/index';
import type { FoodItem } from '../types/food';

jest.mock('../services/foodService', () => ({
  getFoods: jest.fn(async (): Promise<FoodItem[]> => []),
}));

jest.mock('../services/supabase', () => ({
  isSupabaseConfigured: true,
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

describe('Dashboard screen', () => {
  it('renders dashboard sections and an empty pantry state', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { findByText, getByText } = await render(
      <QueryClientProvider client={client}>
        <DashboardScreen />
      </QueryClientProvider>,
    );

    expect(getByText('Good morning')).toBeTruthy();
    expect(await findByText('Categories')).toBeTruthy();
    expect(await findByText('Your pantry is ready')).toBeTruthy();
    client.clear();
  });
});
