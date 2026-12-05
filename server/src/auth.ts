import crypto from 'crypto';

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;
const SCRYPT_BLOCK_SIZE = 8;

/** Hashes a password with a random salt using Node's built-in crypto.scrypt. Never stores plaintext. */
export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .scryptSync(password, salt, SCRYPT_KEYLEN, {
      cost: SCRYPT_COST,
      blockSize: SCRYPT_BLOCK_SIZE,
    })
    .toString('hex');
  return { hash, salt };
}

/** Verifies a plaintext password against a stored hash and salt. */
export function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    const derived = crypto
      .scryptSync(password, salt, SCRYPT_KEYLEN, {
        cost: SCRYPT_COST,
        blockSize: SCRYPT_BLOCK_SIZE,
      })
      .toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
  } catch {
    return false;
  }
}

/** Generates a random session token. */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}
