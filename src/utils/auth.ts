/**
 * Local offline authentication helpers for PLANIVA (demo mode).
 *
 * NOTE: Client-side hashing is only for offline demo persistence without a backend.
 * For production authentication, verify passwords on a secure HTTPS server using
 * bcrypt, scrypt, or Argon2 and issue short-lived signed session tokens.
 */

export function generateSalt(length = 16): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/** Legacy Prompt 3 digest kept strictly for seamless local migration. */
export function hashLegacyDemo(password: string): string {
  let hash = 2166136261;
  for (let i = 0; i < password.length; i++) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo-${(hash >>> 0).toString(16)}`;
}

/** Salted multi-round 256-bit-style mixing digest (pure JS, cross-platform). */
export function hashPasswordSalted(password: string, salt: string): string {
  const input = `${salt}:${password}:${salt.split('').reverse().join('')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;

  // Run multiple stretching rounds to slow naive local guessing
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const c = input.charCodeAt(i) ^ round;
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
      h3 = Math.imul(h3 ^ (h1 >>> 13), 0xc2b2ae35);
      h4 = Math.imul(h4 ^ (h2 >>> 11), 0x27d4eb2f);
    }
    h1 ^= h3 >>> 16;
    h2 ^= h4 >>> 15;
  }

  return [h1, h2, h3, h4]
    .map((n) => (n >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

/** Constant-time string comparison to avoid timing leaks. */
export function timingSafeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

export function verifyPassword(
  password: string,
  storedHash: string,
  salt?: string
): boolean {
  if (salt) {
    const computed = hashPasswordSalted(password, salt);
    return timingSafeEqual(computed, storedHash);
  }
  // Backward compatibility with Prompt 3 unsalted demo hash
  if (storedHash.startsWith('demo-')) {
    return timingSafeEqual(hashLegacyDemo(password), storedHash);
  }
  return false;
}
