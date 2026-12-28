import { describe, expect, it } from '@jest/globals';
import { loginSchema, registerSchema } from '../schemas/authSchema';

describe('authentication form validation', () => {
  it('rejects malformed email and short passwords', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'short' }).success).toBe(false);
  });

  it('normalizes valid registration identity fields', () => {
    const result = registerSchema.parse({
      fullName: '  Pantry Owner ',
      email: ' user@example.com ',
      password: 'correct-horse',
    });
    expect(result.fullName).toBe('Pantry Owner');
    expect(result.email).toBe('user@example.com');
  });
});
