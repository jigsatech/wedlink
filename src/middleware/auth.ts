import type { Request, Response, NextFunction } from 'express';
import { eq, sql } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { verifySessionToken } from '../lib/security.ts';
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

const INITIAL_ADMIN_EMAIL = (process.env['INITIAL_ADMIN_EMAIL'] || 'kijanglords@gmail.com')
  .trim()
  .toLowerCase();

async function syncFirebaseProfile(
  uid: string,
  email: string,
  displayName: string,
): Promise<AuthenticatedProfile | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const existingByUid = await db
    .select()
    .from(profiles)
    .where(eq(profiles.firebaseUid, uid))
    .limit(1);

  if (existingByUid.length > 0) {
    const row = existingByUid[0];
    return {
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      phone: row.phone,
      role: row.role === 'admin' ? 'admin' : 'client',
      planName: row.planName,
      isActive: row.isActive,
    };
  }

  const existingByEmail = await db
    .select()
    .from(profiles)
    .where(eq(profiles.email, normalizedEmail))
    .limit(1);

  if (existingByEmail.length > 0) {
    const row = existingByEmail[0];
    const [updated] = await db
      .update(profiles)
      .set({ firebaseUid: uid })
      .where(eq(profiles.id, row.id))
      .returning();
    return {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      phone: updated.phone,
      role: updated.role === 'admin' ? 'admin' : 'client',
      planName: updated.planName,
      isActive: updated.isActive,
    };
  }

  // Check if any admin exists yet
  const adminCountRes = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(profiles)
    .where(eq(profiles.role, 'admin'));
  const hasAdmin = (adminCountRes[0]?.count ?? 0) > 0;
  const assignedRole: 'admin' | 'client' =
    normalizedEmail === INITIAL_ADMIN_EMAIL || !hasAdmin ? 'admin' : 'client';

  const [created] = await db
    .insert(profiles)
    .values({
      firebaseUid: uid,
      email: normalizedEmail,
      fullName: displayName || normalizedEmail.split('@')[0] || 'Pengguna',
      phone: '',
      role: assignedRole,
      planName: assignedRole === 'admin' ? 'Eksklusif' : 'Editorial',
      isActive: true,
    })
    .onConflictDoUpdate({
      target: profiles.email,
      set: { firebaseUid: uid },
    })
    .returning();

  return {
    id: created.id,
    email: created.email,
    fullName: created.fullName,
    phone: created.phone,
    role: created.role === 'admin' ? 'admin' : 'client',
    planName: created.planName,
    isActive: created.isActive,
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Token otorisasi kosong.' });
    return;
  }

  try {
    // 1. Check signed server session token (email/password login)
    if (token.startsWith('sr_')) {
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
      return;
    }

    // 2. Verify Firebase ID Token
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    if (!email) {
      res.status(401).json({ error: 'Akun Google tidak memiliki alamat email.' });
      return;
    }
    const profile = await syncFirebaseProfile(decoded.uid, email, decoded.name ?? '');
    if (!profile || !profile.isActive) {
      res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan oleh administrator.' });
      return;
    }
    req.profile = profile;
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
