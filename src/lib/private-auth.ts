import crypto from 'node:crypto';

export const PRIVATE_AUTH_COOKIE = 'defior_private_access';

function getSecret(): string {
  return process.env.PRIVATE_POST_PASSWORD || '';
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPrivatePassword(input: string): boolean {
  const secret = getSecret();
  if (!secret || !input) return false;
  return safeEqual(input, secret);
}

export function createPrivateToken(slug: string): string {
  const secret = getSecret();
  if (!secret) return '';
  return crypto
    .createHmac('sha256', secret)
    .update(`defior-unlock:${slug}`)
    .digest('hex');
}

export function isPostUnlocked(
  cookieValue: string | undefined,
  slug: string
): boolean {
  if (!cookieValue) return false;
  const expected = createPrivateToken(slug);
  if (!expected) return false;
  return safeEqual(cookieValue, expected);
}
