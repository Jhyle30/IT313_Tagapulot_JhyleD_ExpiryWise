import { describe, expect, it } from '@jest/globals';
import {
  formatRemainingDays,
  getExpirationStatus,
  getRemainingDays,
} from '../utils/expiration';

describe('expiration utilities', () => {
  const today = new Date(2026, 11, 29);

  it('uses local calendar days without timezone drift', () => {
    expect(getRemainingDays('2027-01-01', today)).toBe(3);
  });

  it('uses the seven-day expiring-soon boundary', () => {
    expect(getExpirationStatus('2027-01-05', today)).toBe('Expiring Soon');
    expect(getExpirationStatus('2027-01-06', today)).toBe('Fresh');
  });

  it('marks items expired only after their expiration date', () => {
    expect(getExpirationStatus('2026-12-28', today)).toBe('Expired');
    expect(formatRemainingDays('2026-12-29', today)).toBe('Expires today');
  });
});
