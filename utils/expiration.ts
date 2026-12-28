import type { ExpirationStatus } from '../types/food';

export function localDateOnly(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getRemainingDays(expirationDate: string, today = new Date()) {
  const expiration = parseLocalDate(expirationDate);
  const current = parseLocalDate(localDateOnly(today));
  return Math.round((expiration.getTime() - current.getTime()) / 86400000);
}

export function getExpirationStatus(expirationDate: string, today = new Date()) {
  const remaining = getRemainingDays(expirationDate, today);
  if (remaining < 0) return 'Expired' as ExpirationStatus;
  if (remaining <= 7) return 'Expiring Soon' as ExpirationStatus;
  return 'Fresh' as ExpirationStatus;
}

export function formatRemainingDays(expirationDate: string, today = new Date()) {
  const remaining = getRemainingDays(expirationDate, today);
  if (remaining < 0) {
    const expiredBy = Math.abs(remaining);
    return `Expired ${expiredBy} day${expiredBy === 1 ? '' : 's'} ago`;
  }
  if (remaining === 0) return 'Expires today';
  if (remaining === 1) return '1 day remaining';
  return `${remaining} days remaining`;
}
