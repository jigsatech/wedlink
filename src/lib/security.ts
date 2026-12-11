import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
export const SESSION_COOKIE_NAME = 'jigsatech_session';

function getSessionSecret(): string {
  const configured = process.env['SESSION_SECRET'];
  return configured && configured.trim().length >= 16 ? configured.trim() : EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash) return false;
  // Support PostgreSQL pgcrypto bcrypt hashes ($2a$, $2b$, $2y$) created directly in Supabase SQL
  if (
    storedHash.startsWith('$2a$') ||
    storedHash.startsWith('$2b$') ||
    storedHash.startsWith('$2y$')
  ) {
    try {
      return bcrypt.compareSync(password, storedHash);
    } catch {
      return false;
    }
  }
  // Support app-generated scrypt hashes (salt:hex)
  if (!storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function parseCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function buildSessionCookie(token: string, isSecure: boolean): string {
  const maxAge = 60 * 60 * 24 * 7; // 7 days
  const sameSite = isSecure ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; ${sameSite}`;
}

export function buildClearSessionCookie(isSecure: boolean): string {
  const sameSite = isSecure ? 'SameSite=None; Secure' : 'SameSite=Lax';
  return `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; ${sameSite}`;
}

export interface SessionPayload {
  sub: string;
  role: 'admin' | 'client';
  exp: number;
}

export function createSessionToken(profileId: string, role: 'admin' | 'client'): string {
  const payload: SessionPayload = {
    sub: profileId,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `sr_${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token.startsWith('sr_')) return null;
  const raw = token.slice(3);
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const RESERVED_SLUGS = new Set([
  'admin',
  'dashboard',
  'login',
  'api',
  'preview',
  'assets',
  'uploads',
  'uploaded-templates',
  'templates',
  'auth',
  'settings',
  'themes',
]);

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(slug) && !RESERVED_SLUGS.has(slug);
}

export function isSafeMediaOrHttpUrl(url: string): boolean {
  if (!url) return true;
  if (
    url.startsWith('/assets/') ||
    url.startsWith('/src/assets/') ||
    url.startsWith('/api/media/') ||
    url.startsWith('/uploaded-templates/') ||
    url.startsWith('preset:')
  ) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
