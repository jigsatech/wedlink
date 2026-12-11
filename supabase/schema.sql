-- ============================================================================
-- JIGSA TECH — SMART DIGITAL SOLUTION
-- Complete Supabase PostgreSQL Schema, Indexes, Triggers, RLS Policies & Seed
-- Covers: Landing Page, Login/Auth, Client Dashboard, Admin Dashboard,
--         Public Invitations, 12 Themes (including 9 Animated Templates),
--         Gallery, Guest Book, RSVP & Wishes, Site Settings, and Media Assets.
--
-- Safe to re-run (idempotent). Paste and run in Supabase SQL Editor.
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
SET search_path TO public, extensions;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

-- 2.1 User Profiles (Super Admin & Client accounts — Database-only Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text,
  full_name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  plan_name text NOT NULL DEFAULT 'Editorial',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now()
);

-- Drop legacy firebase_uid column if schema was created previously
ALTER TABLE public.profiles DROP COLUMN IF EXISTS firebase_uid;

-- 2.2 Invitation Themes Catalog (Editorial, Nusantara, Minimalis, & Animated 2.5D)
CREATE TABLE IF NOT EXISTS public.themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL DEFAULT 'Editorial',
  description text NOT NULL DEFAULT '',
  thumbnail_url text NOT NULL,
  component_key text NOT NULL DEFAULT 'ivory-editorial',
  default_colors jsonb NOT NULL DEFAULT '{"bg":"#FAF8F5","surface":"#F2EDE4","text":"#1C1917","accent":"#8C6A4A"}'::jsonb,
  default_font text NOT NULL DEFAULT 'Cormorant Garamond',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now()
);

-- 2.3 Client Invitations
CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme_id uuid REFERENCES public.themes(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'expired', 'suspended')),
  expires_at timestamp,
  cover_image_url text NOT NULL DEFAULT '',
  couple_data jsonb NOT NULL,
  events_data jsonb NOT NULL,
  love_story jsonb NOT NULL,
  gifts_data jsonb NOT NULL,
  music_url text NOT NULL DEFAULT 'preset:melodi-pagi',
  music_title text NOT NULL DEFAULT 'Melodi Pagi — Akustik Harpa',
  whatsapp_template text NOT NULL DEFAULT '',
  section_config jsonb NOT NULL,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 2.4 Gallery Images per Invitation
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT now()
);

-- 2.5 Guest List & Personalized WhatsApp Link Tracking
CREATE TABLE IF NOT EXISTS public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  group_name text NOT NULL DEFAULT 'Umum',
  is_sent boolean NOT NULL DEFAULT false,
  created_at timestamp NOT NULL DEFAULT now()
);

-- 2.6 Public RSVP Confirmations & Guestbook Wishes
CREATE TABLE IF NOT EXISTS public.rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  attendance text NOT NULL DEFAULT 'hadir' CHECK (attendance IN ('hadir', 'tidak_hadir', 'ragu')),
  guest_count integer NOT NULL DEFAULT 1 CHECK (guest_count >= 0 AND guest_count <= 20),
  message text NOT NULL DEFAULT '',
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now()
);

-- 2.7 Global SaaS Site Settings (Singleton Row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name text NOT NULL DEFAULT 'JIGSA TECH',
  logo_url text NOT NULL DEFAULT '/assets/aistudio/jigsatech_J_f0f377b0.png',
  favicon_url text NOT NULL DEFAULT '/assets/aistudio/jigsatech_J_f0f377b0.png',
  seo_description text NOT NULL DEFAULT '',
  whatsapp_cs text NOT NULL DEFAULT '6281234567890',
  instagram text NOT NULL DEFAULT '@jigsatech.id',
  contact_email text NOT NULL DEFAULT 'halo@jigsatech.id',
  hero_data jsonb NOT NULL,
  pricing_plans jsonb NOT NULL,
  faqs jsonb NOT NULL,
  updated_at timestamp NOT NULL DEFAULT now()
);

-- 2.8 Uploaded Media Assets (Photos, QRIS, Custom Audio MP3)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  mime_type text NOT NULL,
  file_name text NOT NULL,
  data_base64 text NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0),
  created_at timestamp NOT NULL DEFAULT now()
);

-- 2.9 Uploaded Custom ZIP Theme Files (HTML, CSS, JS, Images, Fonts, Audio)
CREATE TABLE IF NOT EXISTS public.theme_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_id uuid NOT NULL REFERENCES public.themes(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  mime_type text NOT NULL,
  content_base64 text NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes >= 0),
  created_at timestamp NOT NULL DEFAULT now(),
  UNIQUE (theme_id, file_path)
);

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_themes_active_created ON public.themes(is_active, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_invitations_user_id ON public.invitations(user_id);
CREATE INDEX IF NOT EXISTS idx_invitations_theme_id ON public.invitations(theme_id);
CREATE INDEX IF NOT EXISTS idx_invitations_status ON public.invitations(status);
CREATE INDEX IF NOT EXISTS idx_invitations_created_at ON public.invitations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gallery_invitation_sort ON public.gallery_images(invitation_id, sort_order ASC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_guests_invitation_created ON public.guests(invitation_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_visible_created ON public.rsvps(invitation_id, is_visible, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_media_assets_owner_id ON public.media_assets(owner_id);
CREATE INDEX IF NOT EXISTS idx_theme_files_theme_path ON public.theme_files(theme_id, file_path);

-- ============================================================================
-- 4. TRIGGERS (Auto-update updated_at)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invitations_updated_at ON public.invitations;
CREATE TRIGGER trg_invitations_updated_at
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- Note: The Express backend connects via PostgreSQL (postgres / service_role)
--       which bypasses RLS safely while enforcing server-side auth & RBAC.
--       Enabling RLS protects private tables (profiles, password_hash, guests,
--       draft invitations) from unauthorized direct Supabase REST/anon access.
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme_files ENABLE ROW LEVEL SECURITY;

-- Site Settings: public read only
DROP POLICY IF EXISTS "public_read_site_settings" ON public.site_settings;
CREATE POLICY "public_read_site_settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (id = 1);

-- Themes: public read only for active themes
DROP POLICY IF EXISTS "public_read_active_themes" ON public.themes;
CREATE POLICY "public_read_active_themes"
  ON public.themes
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Invitations: public read only for published & unexpired invitations
DROP POLICY IF EXISTS "public_read_published_invitations" ON public.invitations;
CREATE POLICY "public_read_published_invitations"
  ON public.invitations
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    AND (expires_at IS NULL OR expires_at > now())
  );

-- Gallery Images: public read only when parent invitation is published
DROP POLICY IF EXISTS "public_read_published_gallery" ON public.gallery_images;
CREATE POLICY "public_read_published_gallery"
  ON public.gallery_images
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.id = gallery_images.invitation_id
        AND i.status = 'published'
        AND (i.expires_at IS NULL OR i.expires_at > now())
    )
  );

-- RSVPs: public read for visible entries on published invitations
DROP POLICY IF EXISTS "public_read_visible_rsvps" ON public.rsvps;
CREATE POLICY "public_read_visible_rsvps"
  ON public.rsvps
  FOR SELECT
  TO anon, authenticated
  USING (
    is_visible = true
    AND EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.status = 'published'
        AND (i.expires_at IS NULL OR i.expires_at > now())
    )
  );

-- RSVPs: public insert allowed only for published invitations
DROP POLICY IF EXISTS "public_insert_rsvps" ON public.rsvps;
CREATE POLICY "public_insert_rsvps"
  ON public.rsvps
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.id = rsvps.invitation_id
        AND i.status = 'published'
        AND (i.expires_at IS NULL OR i.expires_at > now())
    )
  );

-- Media Assets: public read for rendered invitation images/audio
DROP POLICY IF EXISTS "public_read_media_assets" ON public.media_assets;
CREATE POLICY "public_read_media_assets"
  ON public.media_assets
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "public_read_active_theme_files" ON public.theme_files;
CREATE POLICY "public_read_active_theme_files"
  ON public.theme_files
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.themes t
      WHERE t.id = theme_files.theme_id
        AND t.is_active = true
    )
  );

-- Profiles & Guests: intentionally no anon/authenticated policies (server-only access)

-- ============================================================================
-- 6. SEED DATA (IDEMPOTENT)
-- ============================================================================

-- 6.0 Super Admin Account (Database-only login via bcrypt/pgcrypto)
INSERT INTO public.profiles (
  email,
  password_hash,
  full_name,
  phone,
  role,
  plan_name,
  is_active
)
VALUES (
  'jigsatech@gmail.com',
  crypt('jigsa@712', gen_salt('bf', 12)),
  'Super Admin JIGSA TECH',
  '6281234567890',
  'admin',
  'Eksklusif',
  true
)
ON CONFLICT (email) DO UPDATE
SET
  password_hash = EXCLUDED.password_hash,
  full_name = EXCLUDED.full_name,
  role = 'admin',
  plan_name = 'Eksklusif',
  is_active = true;

-- 6.1 Global Site Settings (JIGSA TECH)
INSERT INTO public.site_settings (
  id,
  site_name,
  logo_url,
  favicon_url,
  seo_description,
  whatsapp_cs,
  instagram,
  contact_email,
  hero_data,
  pricing_plans,
  faqs
)
VALUES (
  1,
  'JIGSA TECH',
  '/assets/aistudio/jigsatech_J_f0f377b0.png',
  '/assets/aistudio/jigsatech_J_f0f377b0.png',
  'SMART DIGITAL SOLUTION — Platform undangan pernikahan digital bergaya editorial dengan manajemen daftar tamu, pengiriman WhatsApp personal, amplop digital, dan buku tamu real-time.',
  '6281234567890',
  '@jigsatech.id',
  'halo@jigsatech.id',
  '{
    "headline": "Undangan pernikahan digital yang tenang, hangat, dan berkesan.",
    "subheadline": "Dirancang seperti terbitan editorial dengan tipografi berkarakter. Kelola daftar tamu personal, pantau RSVP secara langsung, dan bagikan undangan lewat WhatsApp dalam hitungan menit.",
    "ctaPrimary": "Lihat Katalog Tema",
    "ctaSecondary": "Pesan Sekarang"
  }'::jsonb,
  '[
    {
      "id": "plan-esensial",
      "name": "Esensial",
      "audience": "Untuk akad intim & resepsi keluarga",
      "price": 149000,
      "duration": "Aktif 6 bulan",
      "highlighted": false,
      "features": [
        "Pilihan 1 tema editorial standar",
        "Hingga 150 nama tamu personal",
        "Detail acara, peta lokasi & Google Calendar",
        "Buku tamu & konfirmasi RSVP real-time",
        "Galeri hingga 6 foto pre-wedding"
      ]
    },
    {
      "id": "plan-editorial",
      "name": "Editorial",
      "audience": "Pilihan favorit calon pengantin",
      "price": 279000,
      "duration": "Aktif 12 bulan",
      "highlighted": true,
      "features": [
        "Akses seluruh katalog tema editorial",
        "Tamu personal & generator WhatsApp tanpa batas",
        "Amplop digital (rekening, QRIS & alamat kado)",
        "Lini masa Love Story & musik latar kustom",
        "Ekspor rekap RSVP ke CSV / Excel"
      ]
    },
    {
      "id": "plan-eksklusif",
      "name": "Eksklusif",
      "audience": "Untuk Wedding Organizer & acara besar",
      "price": 499000,
      "duration": "Aktif selamanya",
      "highlighted": false,
      "features": [
        "Seluruh fitur paket Editorial",
        "Kustomisasi tata letak & prioritas dukungan",
        "Galeri foto resolusi tinggi hingga 24 foto",
        "Asistensi input data & unggah media oleh tim",
        "Moderasi ucapan & pengelompokan tamu VIP"
      ]
    }
  ]'::jsonb,
  '[
    {
      "id": "faq-1",
      "question": "Bagaimana proses pemesanan dan aktivasi akun klien?",
      "answer": "Setelah Anda memilih paket dan menghubungi tim kami melalui WhatsApp, admin akan langsung mendaftarkan akun klien beserta tautan undangan pilihan Anda. Anda segera menerima akses dasbor untuk mengisi detail acara secara mandiri."
    },
    {
      "id": "faq-2",
      "question": "Apakah nama tamu bisa tampil berbeda di setiap tautan yang dikirim?",
      "answer": "Ya. Di dalam Dasbor Klien tersedia fitur Buku Tamu & Generator Link. Cukup masukkan daftar nama tamu (bisa tempel banyak nama sekaligus), sistem otomatis membuat tautan personal (?to=Nama+Tamu) lengkap dengan tombol kirim langsung ke WhatsApp."
    },
    {
      "id": "faq-3",
      "question": "Apakah saya masih bisa mengubah jadwal, foto, atau tema setelah undangan terbit?",
      "answer": "Bisa kapan saja. Seluruh perubahan data mempelai, alamat acara, foto galeri, rekening amplop digital, hingga pergantian tema akan langsung diperbarui pada tautan undangan yang sama."
    },
    {
      "id": "faq-4",
      "question": "Apakah foto yang diunggah akan membuat undangan lambat dibuka di ponsel?",
      "answer": "Tidak. Sistem secara otomatis mengompresi foto di peramban sebelum diunggah agar ukuran berkas tetap ringan namun tajam saat dibuka tamu melalui jaringan seluler."
    },
    {
      "id": "faq-5",
      "question": "Bagaimana cara melihat dan mengunduh rekap kehadiran (RSVP) tamu?",
      "answer": "Seluruh konfirmasi kehadiran (Hadir, Tidak Hadir, Ragu) dan jumlah tamu langsung masuk ke menu Daftar RSVP di Dasbor Klien. Anda dapat memfilter status, memoderasi ucapan, dan mengekspornya ke berkas CSV untuk keperluan katering atau penerima tamu."
    }
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 6.2 All 12 Themes Catalog
INSERT INTO public.themes (
  name, slug, category, description, thumbnail_url, component_key, default_colors, default_font, is_active
)
VALUES
  (
    'Lembah Mineral (Harvest Moon)',
    'lembah-mineral-harvestmoon',
    'Animasi Interaktif',
    'Dunia lembah pastoral 2.5D interaktif ala Harvest Moon dengan karakter berjalan, kincir angin berputar, hewan ladang, musik pastoral, dan Kapel Bulu Biru.',
    '/src/assets/images/theme_harvestmoon_village_1796991513438.jpg',
    'harvestmoon-village',
    '{"bg":"#FBF2DC","surface":"#EEDCB8","text":"#3A2818","accent":"#4F8A4B"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Cherry Grove (Minecraft)',
    'cherry-grove-minecraft',
    'Animasi Interaktif',
    'Dunia voxel 2.5D interaktif bertema Minecraft Cherry Grove dengan hotbar navigasi 5 slot, pohon sakura blok, rubah tidur, bijih berlian, dan piano ambient.',
    '/src/assets/images/theme_minecraft_voxel_1796991517765.jpg',
    'minecraft-voxel',
    '{"bg":"#FCEEF3","surface":"#F4DCE5","text":"#2B2420","accent":"#D86B94"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Lembah Senja II (Storybook)',
    'lembah-senja-2',
    'Animasi Interaktif',
    'Petualangan taman botani cat air 2.5D edisi lengkap dengan karakter artikulasi halus, mini-map interaktif, sakura tepi danau, dan buku tamu mengambang.',
    '/src/assets/images/theme_lembah_senja_2_1796991518364.jpg',
    'animasi-petualangan-2',
    '{"bg":"#FBF4EC","surface":"#EFE1D0","text":"#35271F","accent":"#C46F7D"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Lembah Senja I (Storybook)',
    'lembah-senja-1',
    'Animasi Interaktif',
    'Undangan dunia cerita cat air 2.5D edisi klasik dengan kontrol geser lembut, gazebo tepi danau, narasi kisah cinta, dan musik ambient hangat.',
    '/src/assets/images/theme_lembah_senja_1_1796991517277.jpg',
    'animasi-petualangan-1',
    '{"bg":"#FAF5EE","surface":"#ECE3D5","text":"#352A22","accent":"#B57B63"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Keraton Senja Jawa',
    'keraton-senja-jawa',
    'Adat Nusantara',
    'Terinspirasi arsitektur Joglo, ukiran Gebyok, dan motif Wayang dalam palet Sogan Keraton serta mode Malam Kraton.',
    '/src/assets/images/theme_jawa_keraton_1796984549262.jpg',
    'jawa-keraton',
    '{"bg":"#FAF3E6","surface":"#EFE0C7","text":"#332016","accent":"#C9953B"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Rumah Bapang Betawi',
    'rumah-bapang-betawi',
    'Adat Nusantara',
    'Nuansa heritage Jakarta dengan ornamen Gigi Balang zamrud, aksen emas Surya Betawi, dan mode Malam Batavia.',
    '/src/assets/images/theme_betawi_bapang_1796984591958.jpg',
    'betawi-bapang',
    '{"bg":"#FDF6EA","surface":"#F2E2C7","text":"#3D241C","accent":"#146356"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Pura Senja Bali',
    'pura-senja-bali',
    'Adat Nusantara',
    'Siluet Candi Bentar dan hangatnya batu terakota Ubud berpadu hijau zamrud dengan pilihan mode Purnama Nusa.',
    '/src/assets/images/theme_bali_pura_1796984592340.jpg',
    'bali-pura',
    '{"bg":"#FAF4E8","surface":"#EFE1C8","text":"#3B281E","accent":"#C99542"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Lentera Senja Kyoto',
    'lentera-senja-kyoto',
    'Kultur & Kertas',
    'Estetika kertas sakura dan gerbang Torii dalam nuansa merah marun lembut serta mode Malam Indigo yang puitis.',
    '/src/assets/images/theme_kyoto_sakura_1796984546349.jpg',
    'kyoto-sakura',
    '{"bg":"#FDF2F0","surface":"#F4D9D4","text":"#472329","accent":"#9B2C3E"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Alabaster Minimalist',
    'alabaster-minimalist',
    'Minimalis',
    'Gaya quiet luxury editorial berpalet Alabaster Linen, Sand, Espresso, dan Warm Taupe dengan ruang kosong yang lapang.',
    '/src/assets/images/theme_minimalist_alabaster_1796984544365.jpg',
    'minimalist-alabaster',
    '{"bg":"#FAF8F5","surface":"#F2EDE6","text":"#23201C","accent":"#9A8470"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Kala Ivory',
    'kala-ivory',
    'Editorial',
    'Tipografi serif bergaya majalah cetak di atas kanvas gading hangat dengan tata letak asimetris yang lapang.',
    '/src/assets/images/theme_ivory_preview_1796976194280.jpg',
    'ivory-editorial',
    '{"bg":"#FAF8F5","surface":"#F2EDE4","text":"#1C1917","accent":"#8C6A4A"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Rimba Sage',
    'rimba-sage',
    'Botanical',
    'Nuansa taman tropis bernada hijau sage lembut dan garis tipis organik untuk resepsi ruang terbuka.',
    '/src/assets/images/theme_sage_preview_1796976193498.jpg',
    'sage-botanical',
    '{"bg":"#F4F6F2","surface":"#E6ECE2","text":"#1D2921","accent":"#4A6351"}'::jsonb,
    'Cormorant Garamond',
    true
  ),
  (
    'Senja Nocturne',
    'senja-nocturne',
    'Evening',
    'Keanggunan resepsi malam bernuansa batu gelap dan aksen sampanye hangat yang intim dan tenang.',
    '/src/assets/images/theme_obsidian_preview_1796976197024.jpg',
    'obsidian-evening',
    '{"bg":"#161513","surface":"#211F1C","text":"#F5F1E8","accent":"#C9A978"}'::jsonb,
    'Cormorant Garamond',
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- 6.3 Showcase Profile & 12 Published Demo Invitations (1 per theme) + Gallery, Guests & RSVPs
DO $$
DECLARE
  v_profile_id uuid;
  v_theme_id uuid;
  v_inv_id uuid;
  v_rec record;
  v_wa_template text := E'Yth. {nama_tamu},\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:\n\n*{mempelai}*\n\nInformasi lengkap acara serta konfirmasi kehadiran dapat diakses melalui tautan berikut:\n{link_undangan}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.\n\nTerima kasih.';
  v_section_cfg jsonb := '{"showCouple":true,"showEvents":true,"showCountdown":true,"showLoveStory":true,"showGallery":true,"showGifts":true,"showRsvp":true,"showMusic":true}'::jsonb;
  v_events jsonb := '[
    {
      "id": "evt-akad",
      "title": "Akad Nikah",
      "date": "2027-06-19",
      "startTime": "08:00",
      "endTime": "10:00",
      "timezone": "WIB",
      "venueName": "Pendopo Agung Villa Isola",
      "address": "Jl. Dr. Setiabudi No. 229, Isola, Kec. Sukasari, Kota Bandung",
      "mapsUrl": "https://maps.google.com/?q=Villa+Isola+Bandung"
    },
    {
      "id": "evt-resepsi",
      "title": "Resepsi Pernikahan",
      "date": "2027-06-19",
      "startTime": "11:30",
      "endTime": "14:30",
      "timezone": "WIB",
      "venueName": "Taman Sangkuriang Glasshouse",
      "address": "Jl. Sangkuriang No. 12, Dago, Kecamatan Coblong, Kota Bandung",
      "mapsUrl": "https://maps.google.com/?q=Dago+Bandung"
    }
  ]'::jsonb;
  v_story jsonb := '[
    {
      "id": "story-1",
      "year": "2021",
      "title": "Pertemuan Pertama di Bandung",
      "description": "Berawal dari sebuah diskusi buku arsitektur di ruang baca kecil kawasan Ciumbuleuit, percakapan singkat sore itu berlanjut menjadi persahabatan hangat."
    },
    {
      "id": "story-2",
      "year": "2023",
      "title": "Menyusuri Waktu Bersama",
      "description": "Dari perjalanan lintas kota hingga berbagi rencana hidup sehari-hari, kami belajar bahwa rumah bukan sekadar tempat, melainkan orang yang berjalan di samping kita."
    },
    {
      "id": "story-3",
      "year": "2026",
      "title": "Lamaran Keluarga",
      "description": "Di hadapan kedua keluarga besar, kami mengikat niat baik untuk memulai babak baru kehidupan dalam ikatan pernikahan yang sah."
    }
  ]'::jsonb;
BEGIN
  INSERT INTO public.profiles (email, full_name, phone, role, plan_name, is_active)
  VALUES ('showcase@jigsatech.id', 'Kurasi Editorial JIGSA TECH', '6281234567890', 'client', 'Eksklusif', true)
  ON CONFLICT (email) DO NOTHING;

  SELECT id INTO v_profile_id FROM public.profiles WHERE email = 'showcase@jigsatech.id' LIMIT 1;

  FOR v_rec IN
    SELECT * FROM (VALUES
      ('nadia-raka-mineral', 'lembah-mineral-harvestmoon', 'Raka',   'Nadia',     '/src/assets/images/theme_harvestmoon_village_1796991513438.jpg', 'Bogor Selatan',        '',                       'Melodi Pastoral Lembah Mineral'),
      ('nadia-raka-voxel',   'cherry-grove-minecraft',     'Raka',   'Nadia',     '/src/assets/images/theme_minecraft_voxel_1796991517765.jpg',     'Cherry Grove, Bogor',  '',                       'Piano Ambient Cherry Grove'),
      ('bima-saraswati',     'lembah-senja-2',             'Bima',   'Saraswati', '/src/assets/images/theme_lembah_senja_2_1796991518364.jpg',      'Bandung, Jawa Barat',  '',                       'Senandung Lembah Senja'),
      ('gilang-citra',       'lembah-senja-1',             'Gilang', 'Citra',     '/src/assets/images/theme_lembah_senja_1_1796991517277.jpg',      'Yogyakarta',           '',                       'Melodi Taman Danau'),
      ('raden-ayu',          'keraton-senja-jawa',         'Bagus',  'Sekar',     '/src/assets/images/theme_jawa_keraton_1796984549262.jpg',        'Yogyakarta',           'preset:lantunan-klasik', 'Lantunan Klasik — Kamar Dawai'),
      ('zaenal-fatimah',     'rumah-bapang-betawi',        'Zaenal', 'Fatimah',   '/src/assets/images/theme_betawi_bapang_1796984591958.jpg',       'Jakarta Selatan',      'preset:melodi-pagi',     'Melodi Pagi — Akustik Harpa'),
      ('putu-dewi',          'pura-senja-bali',            'Putu',   'Dewi',      '/src/assets/images/theme_bali_pura_1796984592340.jpg',           'Ubud, Bali',           'preset:senja-teduh',     'Senja Teduh — Piano Minimalis'),
      ('kenji-hana',         'lentera-senja-kyoto',        'Kenji',  'Hana',      '/src/assets/images/theme_kyoto_sakura_1796984546349.jpg',        'Bandung, Jawa Barat',  'preset:senja-teduh',     'Senja Teduh — Piano Minimalis'),
      ('alya-raka',          'alabaster-minimalist',       'Raka',   'Alya',      '/src/assets/images/theme_minimalist_alabaster_1796984544365.jpg','Jakarta Selatan',      'preset:melodi-pagi',     'Melodi Pagi — Akustik Harpa'),
      ('dimas-nadia',        'kala-ivory',                 'Dimas',  'Nadia',     '/src/assets/images/wedding_hero_editorial_1796976193929.jpg',    'Bandung, Jawa Barat',  'preset:melodi-pagi',     'Melodi Pagi — Akustik Harpa'),
      ('arya-kirana',        'rimba-sage',                 'Arya',   'Kirana',    '/src/assets/images/theme_sage_preview_1796976193498.jpg',        'Ubud, Bali',           'preset:senja-teduh',     'Senja Teduh — Piano Minimalis'),
      ('bagas-laras',        'senja-nocturne',             'Bagas',  'Laras',     '/src/assets/images/theme_obsidian_preview_1796976197024.jpg',    'Jakarta Selatan',      'preset:lantunan-klasik', 'Lantunan Klasik — Kamar Dawai')
    ) AS t(slug, theme_slug, groom, bride, cover_url, city, music_url, music_title)
  LOOP
    SELECT id INTO v_theme_id FROM public.themes WHERE slug = v_rec.theme_slug LIMIT 1;

    INSERT INTO public.invitations (
      user_id, theme_id, slug, status, expires_at, cover_image_url,
      couple_data, events_data, love_story, gifts_data,
      music_url, music_title, whatsapp_template, section_config
    )
    VALUES (
      v_profile_id,
      v_theme_id,
      v_rec.slug,
      'published',
      '2028-12-31 23:59:59'::timestamp,
      v_rec.cover_url,
      jsonb_build_object(
        'groom', jsonb_build_object(
          'nickname', v_rec.groom,
          'fullName', v_rec.groom || ' Mahendra Putra',
          'fatherName', 'Bapak Ir. Hendra Wijaya',
          'motherName', 'Ibu Ratna Kusuma',
          'childOrder', 'Putra pertama dari',
          'photoUrl', '/src/assets/images/couple_groom_portrait_1796976196098.jpg',
          'instagram', lower(v_rec.groom) || 'mahendra'
        ),
        'bride', jsonb_build_object(
          'nickname', v_rec.bride,
          'fullName', v_rec.bride || ' Larasati Putri',
          'fatherName', 'Bapak Drs. Bambang Santoso',
          'motherName', 'Ibu Sri Wahyuni',
          'childOrder', 'Putri kedua dari',
          'photoUrl', '/src/assets/images/couple_bride_portrait_1796976197863.jpg',
          'instagram', lower(v_rec.bride) || 'larasati'
        ),
        'openingQuote', 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan-pasangan dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.',
        'quoteSource', 'QS. Ar-Rum: 21',
        'weddingDateLabel', 'Sabtu, 19 Juni 2027',
        'city', v_rec.city
      ),
      v_events,
      v_story,
      jsonb_build_object(
        'banks', jsonb_build_array(
          jsonb_build_object('id', 'bank-1', 'bankName', 'Bank Central Asia (BCA)', 'accountNumber', '2830194821', 'accountHolder', v_rec.groom || ' Mahendra Putra'),
          jsonb_build_object('id', 'bank-2', 'bankName', 'Bank Mandiri', 'accountNumber', '1310019284710', 'accountHolder', v_rec.bride || ' Larasati Putri')
        ),
        'qrisUrl', '',
        'physicalAddress', 'Jl. Hegarmanah Tengah No. 18, Kec. Cidadap, Kota Bandung, 40141',
        'recipientName', v_rec.groom || ' & ' || v_rec.bride
      ),
      v_rec.music_url,
      v_rec.music_title,
      v_wa_template,
      v_section_cfg
    )
    ON CONFLICT (slug) DO NOTHING
    RETURNING id INTO v_inv_id;

    IF v_inv_id IS NOT NULL THEN
      INSERT INTO public.gallery_images (invitation_id, image_url, caption, sort_order) VALUES
        (v_inv_id, '/src/assets/images/wedding_hero_editorial_1796976193929.jpg', 'Sesi pagi di halaman batu', 1),
        (v_inv_id, '/src/assets/images/theme_ivory_preview_1796976194280.jpg', 'Detail kertas undangan dan pita sutra', 2),
        (v_inv_id, '/src/assets/images/theme_sage_preview_1796976193498.jpg', 'Rangkaian meja taman untuk makan siang', 3),
        (v_inv_id, '/src/assets/images/theme_obsidian_preview_1796976197024.jpg', 'Suasana jamuan lilin malam hari', 4);

      INSERT INTO public.guests (invitation_id, name, phone, group_name, is_sent) VALUES
        (v_inv_id, 'Bapak Budi Santoso & Keluarga', '6281211112222', 'Keluarga Besar', true),
        (v_inv_id, 'Siti Rahmawati', '6281322223333', 'Sahabat Kuliah', true),
        (v_inv_id, 'Andi Pratama', '6281533334444', 'Rekan Kerja', false);

      INSERT INTO public.rsvps (invitation_id, guest_name, attendance, guest_count, message, is_visible) VALUES
        (v_inv_id, 'Raka & Dinda', 'hadir', 2, 'Selamat menempuh hidup baru untuk kalian berdua. Semoga selalu saling menjaga dan dipenuhi kebahagiaan.', true),
        (v_inv_id, 'Keluarga Besar Bapak Suryo', 'hadir', 4, 'InsyaAllah kami sekeluarga hadir tepat waktu saat Akad Nikah. Doa terbaik menyertai langkah baru kalian.', true),
        (v_inv_id, 'Farah Nabila', 'ragu', 1, 'Masih menyesuaikan jadwal dinas luar kota, namun doa terbaik selalu untuk kalian berdua.', true);
    END IF;
  END LOOP;
END $$;
