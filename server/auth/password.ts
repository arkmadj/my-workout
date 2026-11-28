import CryptoJS from 'crypto-js'

/**
 * Hashes a password for storage / comparison.
 *
 * SECURITY NOTE: this is an unsalted SHA-256 hash. The code previously called
 * `CryptoJS.SHA256(password, PASSWORD_HASH_SECRET)`, but SHA256 only takes the
 * message, so the secret was always ignored — existing stored hashes are plain
 * SHA-256. The output here is kept byte-for-byte identical so existing users can
 * still sign in. Moving to a slow, salted algorithm (bcrypt/argon2) needs a
 * re-hash-on-login migration; do that here when ready.
 */
export const hashPassword = (password: string): string =>
  CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex)
