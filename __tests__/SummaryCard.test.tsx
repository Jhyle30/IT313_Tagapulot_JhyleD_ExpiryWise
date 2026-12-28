import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { SummaryCard } from '../components/SummaryCard';

describe('SummaryCard', () => {
  it('shows the live value and label', async () => {
    const { getByText } = await render(<SummaryCard label="Expiring soon" value={4} tone="amber" />);
    expect(getByText('4')).toBeTruthy();
    expect(getByText('Expiring soon')).toBeTruthy();
  });
});
