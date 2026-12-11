import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  galleryImages,
  guests,
  invitations,
  mediaAssets,
  profiles,
  rsvps,
  siteSettings,
  themes,
} from './src/db/schema.ts';
import {
  createDefaultInvitationContent,
  DEFAULT_SECTION_CONFIG,
  DEFAULT_WHATSAPP_TEMPLATE,
  ensureSeeded,
} from './src/db/seed.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createSessionToken,
  escapeHtml,
  hashPassword,
  isSafeMediaOrHttpUrl,
  isValidSlug,
  RESERVED_SLUGS,
  sanitizeSlug,
  verifyPassword,
} from './src/lib/security.ts';
import { EDITORIAL_ASSETS } from './src/constants/assets.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_MIMES = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg']);

async function startServer() {
  const app = express();
  const isProd = process.env['NODE_ENV'] === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  // =========================================================================
  // PUBLIC MEDIA SERVING
  // =========================================================================
  app.get('/api/media/:id', async (req, res) => {
    try {
      const id = String(req.params.id || '');
      if (!/^[0-9a-f-]{36}$/i.test(id)) {
        res.status(400).json({ error: 'ID media tidak valid.' });
        return;
      }
      const rows = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.id, id))
        .limit(1);

      if (rows.length === 0) {
        res.status(404).json({ error: 'Media tidak ditemukan.' });
        return;
      }
      const asset = rows[0];
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Content-Length', buffer.length);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch (error) {
      console.error('Media serve error:', error);
      res.status(500).json({ error: 'Gagal memuat media.' });
    }
  });

  // =========================================================================
  // PUBLIC ENDPOINTS (LANDING PAGE & INVITATION VIEWER)
  // =========================================================================
  app.get('/api/public/landing', async (_req, res) => {
    try {
      await ensureSeeded();
      const [settings] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);

      const activeThemes = await db
        .select()
        .from(themes)
        .where(eq(themes.isActive, true))
        .orderBy(asc(themes.createdAt));

      const publishedInvs = await db
        .select({
          slug: invitations.slug,
          themeId: invitations.themeId,
        })
        .from(invitations)
        .where(eq(invitations.status, 'published'));

      const themePreviewMap = new Map<string, string>();
      for (const inv of publishedInvs) {
        if (inv.themeId && !themePreviewMap.has(inv.themeId)) {
          themePreviewMap.set(inv.themeId, inv.slug);
        }
      }

      const enrichedThemes = activeThemes.map((t) => ({
        ...t,
        previewSlug: themePreviewMap.get(t.id) || 'dimas-nadia',
      }));

      res.json({
        settings,
        themes: enrichedThemes,
      });
    } catch (error) {
      console.error('GET /api/public/landing error:', error);
      res.status(500).json({ error: 'Gagal memuat halaman utama.' });
    }
  });

  app.get('/api/public/invitations/:slug', async (req, res) => {
    try {
      await ensureSeeded();
      const slug = sanitizeSlug(String(req.params.slug || ''));
      if (!slug) {
        res.status(404).json({ error: 'Undangan tidak ditemukan.' });
        return;
      }

      const rows = await db
        .select()
        .from(invitations)
        .where(eq(invitations.slug, slug))
        .limit(1);

      if (rows.length === 0) {
        res.status(404).json({ error: 'Undangan tidak ditemukan.' });
        return;
      }

      const inv = rows[0];
      if (inv.status !== 'published') {
        res.status(404).json({
          error:
            inv.status === 'expired'
              ? 'Masa aktif undangan ini telah berakhir.'
              : 'Undangan belum dipublikasikan.',
          status: inv.status,
        });
        return;
      }

      if (inv.expiresAt && new Date(inv.expiresAt).getTime() < Date.now()) {
        res.status(410).json({
          error: 'Masa aktif undangan ini telah berakhir.',
          status: 'expired',
        });
        return;
      }

      const theme = inv.themeId
        ? (await db.select().from(themes).where(eq(themes.id, inv.themeId)).limit(1))[0] ?? null
        : null;

      const gallery = await db
        .select()
        .from(galleryImages)
        .where(eq(galleryImages.invitationId, inv.id))
        .orderBy(asc(galleryImages.sortOrder), asc(galleryImages.createdAt));

      const publicRsvps = await db
        .select()
        .from(rsvps)
        .where(and(eq(rsvps.invitationId, inv.id), eq(rsvps.isVisible, true)))
        .orderBy(desc(rsvps.createdAt))
        .limit(100);

      res.json({
        invitation: {
          ...inv,
          theme,
          gallery,
          rsvps: publicRsvps,
        },
      });
    } catch (error) {
      console.error('GET /api/public/invitations/:slug error:', error);
      res.status(500).json({ error: 'Gagal memuat undangan.' });
    }
  });

  app.post('/api/public/invitations/:slug/rsvp', async (req, res) => {
    try {
      await ensureSeeded();
      const slug = sanitizeSlug(String(req.params.slug || ''));
      const invRows = await db
        .select()
        .from(invitations)
        .where(and(eq(invitations.slug, slug), eq(invitations.status, 'published')))
        .limit(1);

      if (invRows.length === 0) {
        res.status(404).json({ error: 'Undangan tidak ditemukan atau belum aktif.' });
        return;
      }

      const guestName = String(req.body?.guestName || '').trim().slice(0, 120);
      const attendanceRaw = String(req.body?.attendance || 'hadir');
      const attendance =
        attendanceRaw === 'tidak_hadir' || attendanceRaw === 'ragu' ? attendanceRaw : 'hadir';
      const guestCountNum = Number(req.body?.guestCount ?? 1);
      const guestCount = Number.isFinite(guestCountNum)
        ? Math.min(10, Math.max(1, Math.round(guestCountNum)))
        : 1;
      const message = String(req.body?.message || '').trim().slice(0, 800);

      if (!guestName) {
        res.status(400).json({ error: 'Nama tamu wajib diisi.' });
        return;
      }

      const [created] = await db
        .insert(rsvps)
        .values({
          invitationId: invRows[0].id,
          guestName,
          attendance,
          guestCount: attendance === 'tidak_hadir' ? 0 : guestCount,
          message,
          isVisible: true,
        })
        .returning();

      res.status(201).json({ rsvp: created });
    } catch (error) {
      console.error('POST /api/public/invitations/:slug/rsvp error:', error);
      res.status(500).json({ error: 'Gagal menyimpan konfirmasi kehadiran.' });
    }
  });

  // =========================================================================
  // AUTHENTICATION ENDPOINTS
  // =========================================================================
  app.get('/api/auth/bootstrap-status', async (_req, res) => {
    try {
      await ensureSeeded();
      const adminRows = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.role, 'admin'))
        .limit(1);

      res.json({
        needsAdminSetup: adminRows.length === 0,
      });
    } catch (error) {
      console.error('GET /api/auth/bootstrap-status error:', error);
      res.status(500).json({ error: 'Gagal memeriksa status sistem.' });
    }
  });

  app.post('/api/auth/bootstrap-admin', async (req, res) => {
    try {
      await ensureSeeded();
      const existingAdmins = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.role, 'admin'))
        .limit(1);

      if (existingAdmins.length > 0) {
        res.status(409).json({ error: 'Akun admin sudah terdaftar. Silakan masuk.' });
        return;
      }

      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const fullName = String(req.body?.fullName || 'Administrator').trim().slice(0, 100);

      if (!email || !email.includes('@') || password.length < 6) {
        res
          .status(400)
          .json({ error: 'Masukkan email yang valid dan kata sandi minimal 6 karakter.' });
        return;
      }

      const passwordHash = hashPassword(password);
      const [created] = await db
        .insert(profiles)
        .values({
          email,
          passwordHash,
          fullName,
          phone: '',
          role: 'admin',
          planName: 'Eksklusif',
          isActive: true,
        })
        .returning();

      const token = createSessionToken(created.id, 'admin');
      res.status(201).json({
        token,
        profile: {
          id: created.id,
          email: created.email,
          fullName: created.fullName,
          phone: created.phone,
          role: 'admin',
          planName: created.planName,
          isActive: created.isActive,
        },
      });
    } catch (error) {
      console.error('POST /api/auth/bootstrap-admin error:', error);
      res.status(500).json({ error: 'Gagal menyiapkan akun admin.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      await ensureSeeded();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');

      if (!email || !password) {
        res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
        return;
      }

      const rows = await db
        .select()
        .from(profiles)
        .where(eq(profiles.email, email))
        .limit(1);

      if (rows.length === 0 || !verifyPassword(password, rows[0].passwordHash)) {
        res.status(401).json({ error: 'Email atau kata sandi tidak sesuai.' });
        return;
      }

      const user = rows[0];
      if (!user.isActive) {
        res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan oleh administrator.' });
        return;
      }

      const role: 'admin' | 'client' = user.role === 'admin' ? 'admin' : 'client';
      const token = createSessionToken(user.id, role);

      res.json({
        token,
        profile: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          role,
          planName: user.planName,
          isActive: user.isActive,
        },
      });
    } catch (error) {
      console.error('POST /api/auth/login error:', error);
      res.status(500).json({ error: 'Gagal memproses login.' });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ profile: req.profile });
  });

  app.put('/api/auth/account', requireAuth, async (req: AuthRequest, res) => {
    try {
      const fullName = String(req.body?.fullName || '').trim().slice(0, 100);
      const phone = String(req.body?.phone || '').trim().slice(0, 32);
      const newPassword = String(req.body?.newPassword || '');

      const updates: Partial<typeof profiles.$inferInsert> = {};
      if (fullName) updates.fullName = fullName;
      updates.phone = phone;
      if (newPassword) {
        if (newPassword.length < 6) {
          res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
          return;
        }
        updates.passwordHash = hashPassword(newPassword);
      }

      const [updated] = await db
        .update(profiles)
        .set(updates)
        .where(eq(profiles.id, req.profile!.id))
        .returning();

      res.json({
        profile: {
          id: updated.id,
          email: updated.email,
          fullName: updated.fullName,
          phone: updated.phone,
          role: updated.role === 'admin' ? 'admin' : 'client',
          planName: updated.planName,
          isActive: updated.isActive,
        },
      });
    } catch (error) {
      console.error('PUT /api/auth/account error:', error);
      res.status(500).json({ error: 'Gagal memperbarui akun.' });
    }
  });

  // =========================================================================
  // AUTHENTICATED MEDIA UPLOAD (IMAGE & MP3)
  // =========================================================================
  app.post('/api/uploads', requireAuth, async (req: AuthRequest, res) => {
    try {
      const mimeType = String(req.body?.mimeType || '').toLowerCase();
      const fileName = String(req.body?.fileName || 'asset')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .slice(0, 120);
      const dataBase64 = String(req.body?.dataBase64 || '');

      const isImage = ALLOWED_IMAGE_MIMES.has(mimeType);
      const isAudio = ALLOWED_AUDIO_MIMES.has(mimeType);
      if (!isImage && !isAudio) {
        res.status(400).json({
          error: 'Format berkas tidak didukung. Gunakan JPG, PNG, WebP, atau MP3.',
        });
        return;
      }

      const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
      const sizeBytes = Buffer.byteLength(cleanBase64, 'base64');
      const maxBytes = isAudio ? 8 * 1024 * 1024 : 5 * 1024 * 1024;
      if (sizeBytes === 0 || sizeBytes > maxBytes) {
        res.status(400).json({
          error: isAudio
            ? 'Ukuran berkas audio maksimal 8 MB.'
            : 'Ukuran berkas gambar maksimal 5 MB.',
        });
        return;
      }

      const [asset] = await db
        .insert(mediaAssets)
        .values({
          ownerId: req.profile!.id,
          mimeType,
          fileName,
          dataBase64: cleanBase64,
          sizeBytes,
        })
        .returning({ id: mediaAssets.id });

      res.status(201).json({
        id: asset.id,
        url: `/api/media/${asset.id}`,
      });
    } catch (error) {
      console.error('POST /api/uploads error:', error);
      res.status(500).json({ error: 'Gagal mengunggah berkas.' });
    }
  });

  // =========================================================================
  // CLIENT DASHBOARD ENDPOINTS (/api/client/*)
  // =========================================================================
  async function getOrCreateClientInvitation(userId: string, fullName: string) {
    await ensureSeeded();
    const existing = await db
      .select()
      .from(invitations)
      .where(eq(invitations.userId, userId))
      .orderBy(asc(invitations.createdAt))
      .limit(1);

    if (existing.length > 0) return existing[0];

    const firstTheme = (
      await db.select().from(themes).where(eq(themes.isActive, true)).limit(1)
    )[0];

    const baseSlug = sanitizeSlug(fullName || 'undangan') || 'undangan';
    const uniqueSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaults = createDefaultInvitationContent();
    const oneYear = new Date();
    oneYear.setFullYear(oneYear.getFullYear() + 1);

    const [created] = await db
      .insert(invitations)
      .values({
        userId,
        themeId: firstTheme?.id ?? null,
        slug: uniqueSlug,
        status: 'draft',
        expiresAt: oneYear,
        coverImageUrl: EDITORIAL_ASSETS.heroCouple,
        coupleData: defaults.coupleData,
        eventsData: defaults.eventsData,
        loveStory: defaults.loveStory,
        giftsData: defaults.giftsData,
        musicUrl: 'preset:melodi-pagi',
        musicTitle: 'Melodi Pagi — Akustik Harpa',
        whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE,
        sectionConfig: DEFAULT_SECTION_CONFIG,
      })
      .returning();

    return created;
  }

  app.get('/api/client/workspace', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const activeThemes = await db
        .select()
        .from(themes)
        .where(eq(themes.isActive, true))
        .orderBy(asc(themes.createdAt));

      const gallery = await db
        .select()
        .from(galleryImages)
        .where(eq(galleryImages.invitationId, inv.id))
        .orderBy(asc(galleryImages.sortOrder), asc(galleryImages.createdAt));

      const guestRows = await db
        .select()
        .from(guests)
        .where(eq(guests.invitationId, inv.id))
        .orderBy(desc(guests.createdAt));

      const rsvpRows = await db
        .select()
        .from(rsvps)
        .where(eq(rsvps.invitationId, inv.id))
        .orderBy(desc(rsvps.createdAt));

      const currentTheme = activeThemes.find((t) => t.id === inv.themeId) ?? activeThemes[0] ?? null;

      res.json({
        invitation: {
          ...inv,
          theme: currentTheme,
          gallery,
        },
        themes: activeThemes,
        guests: guestRows,
        rsvps: rsvpRows,
      });
    } catch (error) {
      console.error('GET /api/client/workspace error:', error);
      res.status(500).json({ error: 'Gagal memuat ruang kerja undangan.' });
    }
  });

  app.put('/api/client/invitation', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const body = req.body ?? {};
      const updates: Partial<typeof invitations.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (typeof body.slug === 'string') {
        const cleanSlug = sanitizeSlug(body.slug);
        if (!isValidSlug(cleanSlug)) {
          res.status(400).json({
            error:
              'Slug tidak valid. Gunakan huruf kecil, angka, dan tanda hubung (minimal 3 karakter, bukan kata sistem).',
          });
          return;
        }
        if (cleanSlug !== inv.slug) {
          const conflict = await db
            .select({ id: invitations.id })
            .from(invitations)
            .where(eq(invitations.slug, cleanSlug))
            .limit(1);
          if (conflict.length > 0) {
            res.status(409).json({ error: 'Tautan slug tersebut sudah digunakan pasangan lain.' });
            return;
          }
          updates.slug = cleanSlug;
        }
      }

      if (typeof body.status === 'string' && (body.status === 'draft' || body.status === 'published')) {
        if (inv.status !== 'suspended' && inv.status !== 'expired') {
          updates.status = body.status;
        }
      }

      if (typeof body.themeId === 'string' && /^[0-9a-f-]{36}$/i.test(body.themeId)) {
        updates.themeId = body.themeId;
      }

      if (typeof body.coverImageUrl === 'string' && isSafeMediaOrHttpUrl(body.coverImageUrl)) {
        updates.coverImageUrl = body.coverImageUrl;
      }

      if (body.coupleData && typeof body.coupleData === 'object') {
        const cd = body.coupleData;
        if (cd.groom?.photoUrl && !isSafeMediaOrHttpUrl(cd.groom.photoUrl)) cd.groom.photoUrl = '';
        if (cd.bride?.photoUrl && !isSafeMediaOrHttpUrl(cd.bride.photoUrl)) cd.bride.photoUrl = '';
        updates.coupleData = cd;
      }
      if (Array.isArray(body.eventsData)) {
        updates.eventsData = body.eventsData.map((evt: Record<string, unknown>) => ({
          ...evt,
          mapsUrl:
            typeof evt?.mapsUrl === 'string' && isSafeMediaOrHttpUrl(evt.mapsUrl)
              ? evt.mapsUrl
              : '',
        }));
      }
      if (Array.isArray(body.loveStory)) {
        updates.loveStory = body.loveStory;
      }
      if (body.giftsData && typeof body.giftsData === 'object') {
        const gd = body.giftsData;
        if (gd.qrisUrl && !isSafeMediaOrHttpUrl(gd.qrisUrl)) gd.qrisUrl = '';
        updates.giftsData = gd;
      }
      if (typeof body.musicUrl === 'string' && isSafeMediaOrHttpUrl(body.musicUrl)) {
        updates.musicUrl = body.musicUrl;
      }
      if (typeof body.musicTitle === 'string') {
        updates.musicTitle = body.musicTitle.slice(0, 120);
      }
      if (typeof body.whatsappTemplate === 'string') {
        updates.whatsappTemplate = body.whatsappTemplate.slice(0, 1500);
      }
      if (body.sectionConfig && typeof body.sectionConfig === 'object') {
        updates.sectionConfig = body.sectionConfig;
      }

      const [updated] = await db
        .update(invitations)
        .set(updates)
        .where(and(eq(invitations.id, inv.id), eq(invitations.userId, req.profile!.id)))
        .returning();

      res.json({ invitation: updated });
    } catch (error) {
      console.error('PUT /api/client/invitation error:', error);
      res.status(500).json({ error: 'Gagal menyimpan perubahan undangan.' });
    }
  });

  // Client Gallery CRUD
  app.post('/api/client/gallery', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const imageUrl = String(req.body?.imageUrl || '').trim();
      const caption = String(req.body?.caption || '').trim().slice(0, 160);

      if (!imageUrl || !isSafeMediaOrHttpUrl(imageUrl)) {
        res.status(400).json({ error: 'URL foto tidak valid.' });
        return;
      }

      const existingCount = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(galleryImages)
        .where(eq(galleryImages.invitationId, inv.id));

      if ((existingCount[0]?.count ?? 0) >= 24) {
        res.status(400).json({ error: 'Kuota galeri maksimal 24 foto telah tercapai.' });
        return;
      }

      const [created] = await db
        .insert(galleryImages)
        .values({
          invitationId: inv.id,
          imageUrl,
          caption,
          sortOrder: (existingCount[0]?.count ?? 0) + 1,
        })
        .returning();

      res.status(201).json({ image: created });
    } catch (error) {
      console.error('POST /api/client/gallery error:', error);
      res.status(500).json({ error: 'Gagal menambahkan foto ke galeri.' });
    }
  });

  app.delete('/api/client/gallery/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const id = String(req.params.id || '');
      await db
        .delete(galleryImages)
        .where(and(eq(galleryImages.id, id), eq(galleryImages.invitationId, inv.id)));
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/client/gallery/:id error:', error);
      res.status(500).json({ error: 'Gagal menghapus foto galeri.' });
    }
  });

  // Client Guests CRUD & Bulk Import
  app.post('/api/client/guests', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const items = Array.isArray(req.body?.guests)
        ? req.body.guests
        : [{ name: req.body?.name, phone: req.body?.phone, groupName: req.body?.groupName }];

      const cleanRows = items
        .map((item: { name?: string; phone?: string; groupName?: string }) => ({
          invitationId: inv.id,
          name: String(item?.name || '').trim().slice(0, 120),
          phone: String(item?.phone || '').replace(/[^0-9+]/g, '').slice(0, 24),
          groupName: String(item?.groupName || 'Umum').trim().slice(0, 60) || 'Umum',
          isSent: false,
        }))
        .filter((r: { name: string }) => r.name.length > 0)
        .slice(0, 200);

      if (cleanRows.length === 0) {
        res.status(400).json({ error: 'Masukkan minimal satu nama tamu.' });
        return;
      }

      const created = await db.insert(guests).values(cleanRows).returning();
      res.status(201).json({ guests: created });
    } catch (error) {
      console.error('POST /api/client/guests error:', error);
      res.status(500).json({ error: 'Gagal menyimpan daftar tamu.' });
    }
  });

  app.patch('/api/client/guests/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const id = String(req.params.id || '');
      const updates: Partial<typeof guests.$inferInsert> = {};
      if (typeof req.body?.isSent === 'boolean') updates.isSent = req.body.isSent;
      if (typeof req.body?.name === 'string' && req.body.name.trim()) {
        updates.name = req.body.name.trim().slice(0, 120);
      }
      if (typeof req.body?.phone === 'string') {
        updates.phone = req.body.phone.replace(/[^0-9+]/g, '').slice(0, 24);
      }
      if (typeof req.body?.groupName === 'string') {
        updates.groupName = req.body.groupName.trim().slice(0, 60) || 'Umum';
      }

      const [updated] = await db
        .update(guests)
        .set(updates)
        .where(and(eq(guests.id, id), eq(guests.invitationId, inv.id)))
        .returning();

      res.json({ guest: updated });
    } catch (error) {
      console.error('PATCH /api/client/guests/:id error:', error);
      res.status(500).json({ error: 'Gagal memperbarui data tamu.' });
    }
  });

  app.delete('/api/client/guests/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const id = String(req.params.id || '');
      await db
        .delete(guests)
        .where(and(eq(guests.id, id), eq(guests.invitationId, inv.id)));
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/client/guests/:id error:', error);
      res.status(500).json({ error: 'Gagal menghapus tamu.' });
    }
  });

  // Client RSVP Moderation
  app.patch('/api/client/rsvps/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const id = String(req.params.id || '');
      const isVisible = Boolean(req.body?.isVisible);

      const [updated] = await db
        .update(rsvps)
        .set({ isVisible })
        .where(and(eq(rsvps.id, id), eq(rsvps.invitationId, inv.id)))
        .returning();

      res.json({ rsvp: updated });
    } catch (error) {
      console.error('PATCH /api/client/rsvps/:id error:', error);
      res.status(500).json({ error: 'Gagal memperbarui status ucapan.' });
    }
  });

  app.delete('/api/client/rsvps/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const inv = await getOrCreateClientInvitation(req.profile!.id, req.profile!.fullName);
      const id = String(req.params.id || '');
      await db
        .delete(rsvps)
        .where(and(eq(rsvps.id, id), eq(rsvps.invitationId, inv.id)));
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/client/rsvps/:id error:', error);
      res.status(500).json({ error: 'Gagal menghapus data RSVP.' });
    }
  });

  // =========================================================================
  // ADMIN DASHBOARD ENDPOINTS (/api/admin/*)
  // =========================================================================
  app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const [clientsCount] = await db
        .select({
          total: sql<number>`count(*)::int`,
          active: sql<number>`count(*) filter (where ${profiles.isActive} = true)::int`,
        })
        .from(profiles)
        .where(eq(profiles.role, 'client'));

      const [invCount] = await db
        .select({
          total: sql<number>`count(*)::int`,
          published: sql<number>`count(*) filter (where ${invitations.status} = 'published')::int`,
          draft: sql<number>`count(*) filter (where ${invitations.status} = 'draft')::int`,
        })
        .from(invitations);

      const [guestCount] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(guests);

      const [rsvpCount] = await db
        .select({
          total: sql<number>`count(*)::int`,
          attending: sql<number>`coalesce(sum(${rsvps.guestCount}) filter (where ${rsvps.attendance} = 'hadir'), 0)::int`,
        })
        .from(rsvps);

      // Monthly registrations (last 6 months)
      const recentClients = await db
        .select({
          id: profiles.id,
          fullName: profiles.fullName,
          email: profiles.email,
          planName: profiles.planName,
          isActive: profiles.isActive,
          createdAt: profiles.createdAt,
        })
        .from(profiles)
        .where(eq(profiles.role, 'client'))
        .orderBy(desc(profiles.createdAt))
        .limit(8);

      const allClientDates = await db
        .select({ createdAt: profiles.createdAt })
        .from(profiles)
        .where(eq(profiles.role, 'client'));

      const now = new Date();
      const months: { key: string; label: string; count: number }[] = [];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        months.push({ key, label: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, count: 0 });
      }
      for (const row of allClientDates) {
        const d = new Date(row.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const bucket = months.find((m) => m.key === key);
        if (bucket) bucket.count += 1;
      }

      res.json({
        stats: {
          activeClients: clientsCount?.active ?? 0,
          totalClients: clientsCount?.total ?? 0,
          publishedInvitations: invCount?.published ?? 0,
          totalInvitations: invCount?.total ?? 0,
          totalGuests: guestCount?.total ?? 0,
          totalRsvps: rsvpCount?.total ?? 0,
          totalAttendingGuests: rsvpCount?.attending ?? 0,
        },
        registrationChart: months,
        recentClients,
      });
    } catch (error) {
      console.error('GET /api/admin/overview error:', error);
      res.status(500).json({ error: 'Gagal memuat ringkasan admin.' });
    }
  });

  // Admin: Clients Management
  app.get('/api/admin/clients', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const clientRows = await db
        .select({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          phone: profiles.phone,
          role: profiles.role,
          planName: profiles.planName,
          isActive: profiles.isActive,
          createdAt: profiles.createdAt,
        })
        .from(profiles)
        .where(eq(profiles.role, 'client'))
        .orderBy(desc(profiles.createdAt));

      const allInvs = await db
        .select({
          id: invitations.id,
          userId: invitations.userId,
          slug: invitations.slug,
          status: invitations.status,
          expiresAt: invitations.expiresAt,
          themeId: invitations.themeId,
        })
        .from(invitations);

      const invByUser = new Map<string, typeof allInvs[number]>();
      for (const inv of allInvs) {
        if (!invByUser.has(inv.userId)) invByUser.set(inv.userId, inv);
      }

      const enriched = clientRows.map((c) => ({
        ...c,
        invitation: invByUser.get(c.id) ?? null,
      }));

      res.json({ clients: enriched });
    } catch (error) {
      console.error('GET /api/admin/clients error:', error);
      res.status(500).json({ error: 'Gagal memuat daftar client.' });
    }
  });

  app.post('/api/admin/clients', requireAuth, requireAdmin, async (req, res) => {
    try {
      await ensureSeeded();
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const fullName = String(req.body?.fullName || '').trim().slice(0, 100);
      const phone = String(req.body?.phone || '').replace(/[^0-9+]/g, '').slice(0, 24);
      const planName = String(req.body?.planName || 'Editorial').trim().slice(0, 40);
      const themeId = typeof req.body?.themeId === 'string' && req.body.themeId ? req.body.themeId : null;
      const rawSlug = String(req.body?.slug || '');
      const groomNick = String(req.body?.groomName || '').trim() || fullName.split('&')[0]?.trim() || 'Dimas';
      const brideNick = String(req.body?.brideName || '').trim() || fullName.split('&')[1]?.trim() || 'Nadia';

      if (!email || !email.includes('@')) {
        res.status(400).json({ error: 'Alamat email tidak valid.' });
        return;
      }
      if (password.length < 6) {
        res.status(400).json({ error: 'Kata sandi awal minimal 6 karakter.' });
        return;
      }
      if (!fullName) {
        res.status(400).json({ error: 'Nama lengkap client wajib diisi.' });
        return;
      }

      const existingEmail = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.email, email))
        .limit(1);
      if (existingEmail.length > 0) {
        res.status(409).json({ error: 'Email tersebut sudah terdaftar.' });
        return;
      }

      const desiredSlug = sanitizeSlug(rawSlug || `${groomNick}-${brideNick}`);
      let finalSlug = isValidSlug(desiredSlug) ? desiredSlug : `undangan-${Date.now().toString().slice(-5)}`;
      const slugExists = await db
        .select({ id: invitations.id })
        .from(invitations)
        .where(eq(invitations.slug, finalSlug))
        .limit(1);
      if (slugExists.length > 0) {
        finalSlug = `${finalSlug}-${Math.floor(100 + Math.random() * 900)}`;
      }

      const [client] = await db
        .insert(profiles)
        .values({
          email,
          passwordHash: hashPassword(password),
          fullName,
          phone,
          role: 'client',
          planName,
          isActive: true,
        })
        .returning({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          phone: profiles.phone,
          role: profiles.role,
          planName: profiles.planName,
          isActive: profiles.isActive,
          createdAt: profiles.createdAt,
        });

      const resolvedThemeId =
        themeId ||
        (await db.select({ id: themes.id }).from(themes).where(eq(themes.isActive, true)).limit(1))[0]?.id ||
        null;

      const defaults = createDefaultInvitationContent(groomNick, brideNick);
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      const [inv] = await db
        .insert(invitations)
        .values({
          userId: client.id,
          themeId: resolvedThemeId,
          slug: finalSlug,
          status: 'draft',
          expiresAt,
          coverImageUrl: EDITORIAL_ASSETS.heroCouple,
          coupleData: defaults.coupleData,
          eventsData: defaults.eventsData,
          loveStory: defaults.loveStory,
          giftsData: defaults.giftsData,
          musicUrl: 'preset:melodi-pagi',
          musicTitle: 'Melodi Pagi — Akustik Harpa',
          whatsappTemplate: DEFAULT_WHATSAPP_TEMPLATE,
          sectionConfig: DEFAULT_SECTION_CONFIG,
        })
        .returning();

      res.status(201).json({
        client: {
          ...client,
          invitation: {
            id: inv.id,
            slug: inv.slug,
            status: inv.status,
            expiresAt: inv.expiresAt,
            themeId: inv.themeId,
          },
        },
      });
    } catch (error) {
      console.error('POST /api/admin/clients error:', error);
      res.status(500).json({ error: 'Gagal membuat akun client baru.' });
    }
  });

  app.patch('/api/admin/clients/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const updates: Partial<typeof profiles.$inferInsert> = {};
      if (typeof req.body?.isActive === 'boolean') updates.isActive = req.body.isActive;
      if (typeof req.body?.fullName === 'string' && req.body.fullName.trim()) {
        updates.fullName = req.body.fullName.trim().slice(0, 100);
      }
      if (typeof req.body?.phone === 'string') {
        updates.phone = req.body.phone.replace(/[^0-9+]/g, '').slice(0, 24);
      }
      if (typeof req.body?.planName === 'string' && req.body.planName.trim()) {
        updates.planName = req.body.planName.trim().slice(0, 40);
      }
      if (typeof req.body?.newPassword === 'string' && req.body.newPassword.length > 0) {
        if (req.body.newPassword.length < 6) {
          res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
          return;
        }
        updates.passwordHash = hashPassword(req.body.newPassword);
      }

      const [updated] = await db
        .update(profiles)
        .set(updates)
        .where(and(eq(profiles.id, id), eq(profiles.role, 'client')))
        .returning({
          id: profiles.id,
          email: profiles.email,
          fullName: profiles.fullName,
          phone: profiles.phone,
          planName: profiles.planName,
          isActive: profiles.isActive,
        });

      if (!updated) {
        res.status(404).json({ error: 'Client tidak ditemukan.' });
        return;
      }

      res.json({ client: updated });
    } catch (error) {
      console.error('PATCH /api/admin/clients/:id error:', error);
      res.status(500).json({ error: 'Gagal memperbarui akun client.' });
    }
  });

  app.delete('/api/admin/clients/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      await db
        .delete(profiles)
        .where(and(eq(profiles.id, id), eq(profiles.role, 'client')));
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/admin/clients/:id error:', error);
      res.status(500).json({ error: 'Gagal menghapus akun client.' });
    }
  });

  // Admin: Invitations Management
  app.get('/api/admin/invitations', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const rows = await db
        .select({
          id: invitations.id,
          slug: invitations.slug,
          status: invitations.status,
          expiresAt: invitations.expiresAt,
          themeId: invitations.themeId,
          coupleData: invitations.coupleData,
          createdAt: invitations.createdAt,
          updatedAt: invitations.updatedAt,
          ownerId: profiles.id,
          ownerName: profiles.fullName,
          ownerEmail: profiles.email,
          ownerPlan: profiles.planName,
          themeName: themes.name,
        })
        .from(invitations)
        .innerJoin(profiles, eq(invitations.userId, profiles.id))
        .leftJoin(themes, eq(invitations.themeId, themes.id))
        .orderBy(desc(invitations.createdAt));

      res.json({ invitations: rows });
    } catch (error) {
      console.error('GET /api/admin/invitations error:', error);
      res.status(500).json({ error: 'Gagal memuat daftar undangan.' });
    }
  });

  app.patch('/api/admin/invitations/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const updates: Partial<typeof invitations.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (
        typeof req.body?.status === 'string' &&
        ['draft', 'published', 'expired', 'suspended'].includes(req.body.status)
      ) {
        updates.status = req.body.status;
      }
      if (req.body?.expiresAt !== undefined) {
        updates.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
      }
      if (typeof req.body?.themeId === 'string' && /^[0-9a-f-]{36}$/i.test(req.body.themeId)) {
        updates.themeId = req.body.themeId;
      }

      const [updated] = await db
        .update(invitations)
        .set(updates)
        .where(eq(invitations.id, id))
        .returning();

      res.json({ invitation: updated });
    } catch (error) {
      console.error('PATCH /api/admin/invitations/:id error:', error);
      res.status(500).json({ error: 'Gagal memperbarui status undangan.' });
    }
  });

  // Admin: Themes Management
  app.get('/api/admin/themes', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const rows = await db.select().from(themes).orderBy(asc(themes.createdAt));
      res.json({ themes: rows });
    } catch (error) {
      console.error('GET /api/admin/themes error:', error);
      res.status(500).json({ error: 'Gagal memuat daftar tema.' });
    }
  });

  app.post('/api/admin/themes', requireAuth, requireAdmin, async (req, res) => {
    try {
      const name = String(req.body?.name || '').trim().slice(0, 80);
      const slug = sanitizeSlug(String(req.body?.slug || name));
      const category = String(req.body?.category || 'Editorial').trim().slice(0, 40);
      const description = String(req.body?.description || '').trim().slice(0, 280);
      const thumbnailUrl = String(req.body?.thumbnailUrl || EDITORIAL_ASSETS.themeIvory).trim();
      const componentKey = String(req.body?.componentKey || 'ivory-editorial').trim();
      const defaultFont = String(req.body?.defaultFont || 'Cormorant Garamond').trim();
      const defaultColors = req.body?.defaultColors || {
        bg: '#FAF8F5',
        surface: '#F2EDE4',
        text: '#1C1917',
        accent: '#8C6A4A',
      };

      if (!name || !slug) {
        res.status(400).json({ error: 'Nama tema wajib diisi.' });
        return;
      }
      if (!isSafeMediaOrHttpUrl(thumbnailUrl)) {
        res.status(400).json({ error: 'URL thumbnail tidak valid.' });
        return;
      }

      const [created] = await db
        .insert(themes)
        .values({
          name,
          slug,
          category,
          description,
          thumbnailUrl,
          componentKey,
          defaultColors,
          defaultFont,
          isActive: true,
        })
        .returning();

      res.status(201).json({ theme: created });
    } catch (error) {
      console.error('POST /api/admin/themes error:', error);
      res.status(500).json({ error: 'Gagal menambahkan tema baru.' });
    }
  });

  app.patch('/api/admin/themes/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
      const id = String(req.params.id || '');
      const updates: Partial<typeof themes.$inferInsert> = {};
      if (typeof req.body?.name === 'string' && req.body.name.trim()) {
        updates.name = req.body.name.trim().slice(0, 80);
      }
      if (typeof req.body?.category === 'string') {
        updates.category = req.body.category.trim().slice(0, 40);
      }
      if (typeof req.body?.description === 'string') {
        updates.description = req.body.description.trim().slice(0, 280);
      }
      if (typeof req.body?.thumbnailUrl === 'string' && isSafeMediaOrHttpUrl(req.body.thumbnailUrl)) {
        updates.thumbnailUrl = req.body.thumbnailUrl;
      }
      if (typeof req.body?.componentKey === 'string') {
        updates.componentKey = req.body.componentKey;
      }
      if (typeof req.body?.defaultFont === 'string') {
        updates.defaultFont = req.body.defaultFont;
      }
      if (req.body?.defaultColors && typeof req.body.defaultColors === 'object') {
        updates.defaultColors = req.body.defaultColors;
      }
      if (typeof req.body?.isActive === 'boolean') {
        updates.isActive = req.body.isActive;
      }

      const [updated] = await db
        .update(themes)
        .set(updates)
        .where(eq(themes.id, id))
        .returning();

      res.json({ theme: updated });
    } catch (error) {
      console.error('PATCH /api/admin/themes/:id error:', error);
      res.status(500).json({ error: 'Gagal memperbarui tema.' });
    }
  });

  // Admin: Global Site Settings
  app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
    try {
      await ensureSeeded();
      const [settings] = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);
      res.json({ settings });
    } catch (error) {
      console.error('GET /api/admin/settings error:', error);
      res.status(500).json({ error: 'Gagal memuat pengaturan website.' });
    }
  });

  app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
    try {
      await ensureSeeded();
      const body = req.body ?? {};
      const updates: Partial<typeof siteSettings.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (typeof body.siteName === 'string' && body.siteName.trim()) {
        updates.siteName = body.siteName.trim().slice(0, 80);
      }
      if (typeof body.logoUrl === 'string' && isSafeMediaOrHttpUrl(body.logoUrl)) {
        updates.logoUrl = body.logoUrl;
      }
      if (typeof body.faviconUrl === 'string' && isSafeMediaOrHttpUrl(body.faviconUrl)) {
        updates.faviconUrl = body.faviconUrl;
      }
      if (typeof body.seoDescription === 'string') {
        updates.seoDescription = body.seoDescription.trim().slice(0, 320);
      }
      if (typeof body.whatsappCs === 'string') {
        updates.whatsappCs = body.whatsappCs.replace(/[^0-9]/g, '').slice(0, 20);
      }
      if (typeof body.instagram === 'string') {
        updates.instagram = body.instagram.trim().slice(0, 80);
      }
      if (typeof body.contactEmail === 'string') {
        updates.contactEmail = body.contactEmail.trim().slice(0, 120);
      }
      if (body.heroData && typeof body.heroData === 'object') {
        updates.heroData = body.heroData;
      }
      if (Array.isArray(body.pricingPlans)) {
        updates.pricingPlans = body.pricingPlans;
      }
      if (Array.isArray(body.faqs)) {
        updates.faqs = body.faqs;
      }

      const [updated] = await db
        .update(siteSettings)
        .set(updates)
        .where(eq(siteSettings.id, 1))
        .returning();

      res.json({ settings: updated });
    } catch (error) {
      console.error('PUT /api/admin/settings error:', error);
      res.status(500).json({ error: 'Gagal menyimpan pengaturan website.' });
    }
  });

  // =========================================================================
  // DYNAMIC OPEN GRAPH META INJECTION FOR INVITATION ROUTES (/:slug)
  // =========================================================================
  async function injectDynamicOgTags(html: string, reqPath: string): Promise<string> {
    const cleanPath = reqPath.replace(/^\/+|\/+$/g, '');
    if (!cleanPath || cleanPath.includes('/') || RESERVED_SLUGS.has(cleanPath)) {
      return html;
    }
    try {
      await ensureSeeded();
      const rows = await db
        .select({
          slug: invitations.slug,
          coverImageUrl: invitations.coverImageUrl,
          coupleData: invitations.coupleData,
          status: invitations.status,
        })
        .from(invitations)
        .where(and(eq(invitations.slug, cleanPath), eq(invitations.status, 'published')))
        .limit(1);

      if (rows.length === 0) return html;
      const inv = rows[0];
      const title = `Undangan Pernikahan ${inv.coupleData.groom.nickname} & ${inv.coupleData.bride.nickname}`;
      const desc = `Kami mengundang Anda untuk menghadiri hari bahagia ${inv.coupleData.groom.fullName} & ${inv.coupleData.bride.fullName} pada ${inv.coupleData.weddingDateLabel}.`;
      const safeTitle = escapeHtml(title);
      const safeDesc = escapeHtml(desc);
      const safeImg = escapeHtml(inv.coverImageUrl || EDITORIAL_ASSETS.heroCouple);

      return html
        .replace(/<title>.*?<\/title>/, `<title>${safeTitle}</title>`)
        .replace(
          /<meta property="og:title" content=".*?" \/>/,
          `<meta property="og:title" content="${safeTitle}" />`,
        )
        .replace(
          /<meta property="og:description" content=".*?" \/>/,
          `<meta property="og:description" content="${safeDesc}" />\n    <meta property="og:image" content="${safeImg}" />`,
        );
    } catch {
      return html;
    }
  }

  // =========================================================================
  // STATIC SERVING FOR ANIMATED GITHUB TEMPLATES (/templates/*)
  // =========================================================================
  const templatesDir = isProd
    ? path.resolve(__dirname, 'dist/templates')
    : path.resolve(__dirname, 'public/templates');
  app.use('/templates', express.static(templatesDir));

  // =========================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC SERVING
  // =========================================================================
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        template = await injectDynamicOgTags(template, req.path);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.use(async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(distDir, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await injectDynamicOgTags(template, req.path);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`JIGSA TECH server running on http://0.0.0.0:${port}`);
  });
}

startServer();
