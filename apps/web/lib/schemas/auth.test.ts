import { describe, expect, it } from 'vitest';
import { newPasswordSchema, parseResetLink } from '@/lib/schemas/auth';

describe('parseResetLink', () => {
  it('reads the email and the code from the fragment of the link', () => {
    expect(parseResetLink('#email=anna%2Btest%40example.com&code=Q2ZESjg_-x')).toEqual({
      email: 'anna+test@example.com',
      code: 'Q2ZESjg_-x',
    });
  });

  it.each(['', '#', '#email=anna%40example.com', '#code=abc', '#email=anna&code=abc'])(
    'returns null for the incomplete link "%s"',
    (hash) => {
      expect(parseResetLink(hash)).toBeNull();
    },
  );
});

describe('newPasswordSchema', () => {
  it('accepts a password that the backend accepts', () => {
    expect(newPasswordSchema.safeParse('Abcdefgh1!').success).toBe(true);
  });

  it.each(['Abcdef1!', 'abcdefgh1!', 'ABCDEFGH1!', 'Abcdefghi!', 'Abcdefgh12'])('rejects "%s"', (password) => {
    expect(newPasswordSchema.safeParse(password).success).toBe(false);
  });
});
