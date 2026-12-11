import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import {
  parseCookieValue,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '../lib/security.ts';
import { db } from '../db/index.ts';
import { profiles } from '../db/schema.ts';

export interface AuthenticatedProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'admin' | 'client';
  planName: string;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  profile?: AuthenticatedProfile;
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice('Bearer '.length).trim();
    if (bearer) return bearer;
  }
  const cookieToken = parseCookieValue(req.headers.cookie, SESSION_COOKIE_NAME);
  return cookieToken || null;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  try {
    const payload = verifySessionToken(token);
    if (!payload) {
      res.status(401).json({ error: 'Sesi telah berakhir. Silakan masuk kembali.' });
      return;
    }

    const rows = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, payload.sub))
      .limit(1);

    if (rows.length === 0 || !rows[0].isActive) {
      res.status(403).json({ error: 'Akun tidak aktif atau tidak ditemukan.' });
      return;
    }

    const row = rows[0];
    req.profile = {
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      phone: row.phone,
      role: row.role === 'admin' ? 'admin' : 'client',
      planName: row.planName,
      isActive: row.isActive,
    };
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'Autentikasi gagal. Silakan masuk ulang.' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.profile || req.profile.role !== 'admin') {
    res.status(403).json({ error: 'Akses ditolak. Khusus administrator.' });
    return;
  }
  next();
};
