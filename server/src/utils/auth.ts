import crypto from 'node:crypto';

export interface AdminTokenPayload {
  adminId: number;
  email: string;
  iat: number;
  exp: number;
}

function getTokenSecret(): string {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      'ADMIN_TOKEN_SECRET belum dikonfigurasi atau terlalu pendek di environment variables.'
    );
  }
  return secret;
}

/**
 * Menghasilkan hash password menggunakan scrypt dan random salt 16-byte.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Memverifikasi password terhadap hash tersimpan dengan timingSafeEqual.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;

  const [salt, expectedHex] = parts;
  const expectedBuffer = Buffer.from(expectedHex, 'hex');
  const actualBuffer = crypto.scryptSync(password, salt, 64);

  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8');
}

/**
 * Membuat token HMAC-SHA256 (format JWT HS256) untuk sesi admin.
 */
export function signAdminToken(payload: {
  adminId: number;
  email: string;
}): string {
  const secret = getTokenSecret();
  const expiresIn = Number(process.env.ADMIN_TOKEN_EXPIRES_IN) || 86400;
  const now = Math.floor(Date.now() / 1000);

  const headerSegment = toBase64Url(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' })
  );
  const payloadSegment = toBase64Url(
    JSON.stringify({
      adminId: payload.adminId,
      email: payload.email,
      iat: now,
      exp: now + expiresIn,
    } satisfies AdminTokenPayload)
  );

  const signingInput = `${headerSegment}.${payloadSegment}`;
  const signature = toBase64Url(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );

  return `${signingInput}.${signature}`;
}

/**
 * Memverifikasi signature dan masa berlaku token admin.
 */
export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerSegment, payloadSegment, signatureSegment] = parts;
    const signingInput = `${headerSegment}.${payloadSegment}`;
    const secret = getTokenSecret();

    const expectedSignature = toBase64Url(
      crypto.createHmac('sha256', secret).update(signingInput).digest()
    );

    const sigBuf = Buffer.from(signatureSegment, 'utf8');
    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(fromBase64Url(payloadSegment)) as AdminTokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!decoded.adminId || !decoded.email || decoded.exp <= now) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
