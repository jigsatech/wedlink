# JIGSA TECH — Platform Undangan Pernikahan Digital

**JIGSA TECH** (*Smart Digital Solution*) adalah platform SaaS full-stack untuk pembuatan, pengelolaan, dan publikasi undangan pernikahan digital. Platform ini menghubungkan halaman katalog publik, halaman undangan interaktif untuk tamu (`/:slug`), **Dasbor Klien** untuk pasangan mempelai/EO, dan **Admin Console** terpusat—semuanya terintegrasi langsung dengan database PostgreSQL (**Supabase**).

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Katalog Tema Bawaan & Upload ZIP](#katalog-tema-bawaan--upload-zip)
3. [Arsitektur & Teknologi](#arsitektur--teknologi)
4. [Struktur Proyek](#struktur-proyek)
5. [Skema Database PostgreSQL / Supabase](#skema-database-postgresql--supabase)
6. [Konfigurasi Environment](#konfigurasi-environment)
7. [Instalasi & Menjalankan Aplikasi](#instalasi--menjalankan-aplikasi)
8. [Panduan Template ZIP untuk Admin](#panduan-template-zip-untuk-admin)
9. [Ringkasan Endpoint API](#ringkasan-endpoint-api)
10. [Autentikasi & Keamanan](#autentikasi--keamanan)

---

## Fitur Utama

### 1. Halaman Publik (`/` & `/:slug`)
- **Landing Page Dinamis (`/`)**: Menampilkan profil brand, pratinjau katalog tema aktif dari database, rincian paket harga, FAQ, dan informasi kontak CS yang seluruhnya dikelola dari Admin Console.
- **Halaman Undangan Tamu (`/:slug`)**:
  - Mendukung sapaan nama tamu personal via query string (`/:slug?to=Nama+Tamu`).
  - Menyajikan dua jenis renderer otomatis:
    - **Tema Editorial React**: `ivory-editorial`, `sage-botanical`, `obsidian-evening` (lengkap dengan amplop pembuka, profil mempelai, hitung mundur, detail acara + Google Maps + simpan ke Google Calendar, kisah cinta, galeri foto + lightbox, amplop digital/QRIS, musik latar, serta form RSVP & ucapan real-time).
    - **Tema Animasi Interaktif & Template ZIP Kustom**: Dirender dalam iframe penuh dengan injeksi `jigsatech-bridge.js` sehingga data mempelai, acara, galeri, kado, musik, dan RSVP tersinkronisasi langsung dengan database.
  - **Dynamic Open Graph Tags**: Server menyuntikkan `<title>`, `og:title`, `og:description`, dan `og:image` sesuai data undangan saat tautan `/:slug` dibagikan ke WhatsApp atau media sosial.

### 2. Dasbor Klien (`/dashboard`)
- **Ringkasan & Statistik**: Jumlah tamu diundang, undangan terkirim, konfirmasi hadir, dan total tamu hadir.
- **Editor Undangan Lengkap**:
  - Data kedua mempelai (nama lengkap, panggilan, anak ke-, nama orang tua, Instagram, foto).
  - Rangkaian acara (Akad/Pemberkatan, Resepsi, zona waktu WIB/WITA/WIT, lokasi, dan tautan Google Maps).
  - Kisah cinta (timeline perjalanan pasangan).
  - Amplop digital (rekening bank, QRIS, alamat pengiriman kado fisik).
  - Pengaturan tampilan section, pemilihan tema, slug tautan undangan, dan musik latar (preset audio atau unggah MP3/WAV/OGG).
- **Manajemen Galeri Foto**: Unggah, urutkan, dan beri caption foto prewedding (otomatis dikompresi di sisi klien sebelum disimpan).
- **Buku Tamu & Generator Tautan WhatsApp**: Tambah/edit daftar tamu, kelompok tamu, salin tautan personal (`/:slug?to=...`), dan kirim pesan undangan WhatsApp sesuai template pesan yang dapat dikustomisasi.
- **Moderasi RSVP & Ucapan**: Pantau daftar konfirmasi kehadiran, tampilkan/sembunyikan ucapan publik, atau hapus entri RSVP.

### 3. Admin Console (`/admin`)
- **Dashboard Overview**: Statistik total klien, undangan aktif/draft, total RSVP, dan distribusi penggunaan tema.
- **Manajemen Client**: Buat akun klien baru, ubah status aktif/nonaktif, paket (`planName`), reset kata sandi, dan hapus akun.
- **Manajemen Undangan**: Pantau seluruh undangan klien, ubah status (`draft`, `published`, `expired`, `suspended`), atur masa berlaku, atau pindah kepemilikan/tema.
- **Manajemen Tema & Upload ZIP**:
  - Kelola tema bawaan maupun tema kustom (aktifkan/nonaktifkan, ubah nama, kategori, deskripsi, thumbnail, font, dan palet warna).
  - **Upload File `.zip` Template Desain Baru**: Admin cukup mengunggah paket `.zip` berisi kode HTML/CSS/JS/aset untuk langsung menerbitkan tema baru ke seluruh halaman (katalog landing page, pilihan tema klien, serta preview undangan demo otomatis).
- **Pengaturan Website**: Edit nama situs, logo, favicon, deskripsi SEO, WhatsApp CS, Instagram, email kontak, konten hero, daftar paket harga, dan FAQ.
- **Akun Admin**: Perbarui profil dan kata sandi akun administrator yang sedang login.

---

## Katalog Tema Bawaan & Upload ZIP

Sistem menyediakan **12 tema bawaan** siap pakai ditambah dukungan tema kustom berbasis ZIP:

| Kategori | Nama Tema | Slug | Component Key |
| --- | --- | --- | --- |
| Editorial | Kala Ivory | `kala-ivory` | `ivory-editorial` |
| Botanical | Rimba Sage | `rimba-sage` | `sage-botanical` |
| Evening | Senja Nocturne | `senja-nocturne` | `obsidian-evening` |
| Adat Nusantara | Keraton Senja Jawa | `keraton-senja-jawa` | `jawa-keraton` |
| Adat Nusantara | Rumah Bapang Betawi | `rumah-bapang-betawi` | `betawi-bapang` |
| Adat Nusantara | Pura Senja Bali | `pura-senja-bali` | `bali-pura` |
| Kultur & Kertas | Lentera Senja Kyoto | `lentera-senja-kyoto` | `kyoto-sakura` |
| Minimalis | Alabaster Minimalist | `alabaster-minimalist` | `minimalist-alabaster` |
| Animasi Interaktif | Esensial | `lembah-mineral-harvestmoon` | `harvestmoon-village` |
| Animasi Interaktif | Cherry Grove (Minecraft) | `cherry-grove-minecraft` | `minecraft-voxel` |
| Animasi Interaktif | Lembah Senja II (Storybook) | `lembah-senja-2` | `animasi-petualangan-2` |
| Animasi Interaktif | Lembah Senja I (Storybook) | `lembah-senja-1` | `animasi-petualangan-1` |
| Kustom Admin | Sesuai unggahan Admin | `<slug-tema>` | `custom:<slug-tema>` |

---

## Arsitektur & Teknologi

- **Frontend**: React 19, TypeScript, Vite 8, React Router v7, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, `browser-image-compression`.
- **Backend**: Node.js + Express (`server.ts`) berjalan dalam satu server (menggunakan Vite middleware saat development dan file statis `dist/` saat production).
- **Database & ORM**: PostgreSQL (utama menggunakan **Supabase** via `SUPABASE_DB_URL`, dengan fallback konfigurasi `SQL_HOST`/`SQL_*`) dikelola melalui **Drizzle ORM** (`pg` pool) dan skema SQL siap pakai di `supabase/schema.sql`.
- **Template Engine Eksternal/Kustom**: Ekstraksi ZIP di server menggunakan `adm-zip`, penyimpanan file di tabel `theme_files`, dan injeksi skrip bridge `/templates/shared/jigsatech-bridge.js`.
- **Keamanan**: Hash kata sandi dengan `bcryptjs` (kompatibel dengan hash `pgcrypto` `bf` dari SQL Supabase) serta sesi berbasis cookie `HttpOnly` bertanda tangan HMAC-SHA256.

---

## Struktur Proyek

```text
.
├── index.html                        # Entry HTML & metadata Open Graph bawaan
├── metadata.json                     # Informasi metadata aplikasi
├── package.json                      # Dependensi & skrip npm
├── server.ts                         # Express server, seluruh API, SSR/OG tag, & static serving
├── tsconfig.json                     # Konfigurasi TypeScript
├── vite.config.ts                    # Konfigurasi Vite + salin aset unbundled saat build
├── .env.example                      # Contoh variabel lingkungan
├── public/
│   ├── favicon.ico
│   ├── assets/aistudio/
│   │   └── jigsatech_J_f0f377b0.png  # Logo resmi JIGSA TECH
│   └── templates/                    # 9 template animasi bawaan + shared bridge
│       ├── shared/jigsatech-bridge.js
│       ├── animasi-petualangan-1/
│       ├── animasi-petualangan-2/
│       ├── bali-pura/
│       ├── betawi-bapang/
│       ├── harvestmoon-village/
│       ├── jawa-keraton/
│       ├── kyoto-sakura/
│       ├── minecraft-voxel/
│       └── minimalist-alabaster/
├── supabase/
│   └── schema.sql                    # DDL lengkap, seed data, & pembuatan Super Admin Supabase
└── src/
    ├── App.tsx                       # Router utama & ProtectedRoute
    ├── index.css                     # Tailwind CSS v4 & utilitas tipografi
    ├── main.tsx                      # Mount React root
    ├── assets/images/                # Aset foto editorial & thumbnail tema bawaan
    ├── components/
    │   ├── DashboardShell.tsx        # Layout sidebar & navigasi Admin/Client
    │   └── SafeImage.tsx             # Komponen gambar dengan fallback elegan
    ├── constants/
    │   └── assets.ts                 # Pemetaan path aset & daftar musik preset
    ├── context/
    │   └── AuthContext.tsx           # State autentikasi pengguna
    ├── db/
    │   ├── drizzle.config.ts         # Konfigurasi Drizzle Kit
    │   ├── index.ts                  # Pool PostgreSQL (Supabase URI parser + SSL)
    │   ├── schema.ts                 # Definisi seluruh tabel & relasi Drizzle
    │   └── seed.ts                   # Seed otomatis pengaturan, tema, & demo undangan
    ├── lib/
    │   ├── ambientAudio.ts           # Pemutar musik latar (Web Audio preset & file audio)
    │   ├── mediaUpload.ts            # Kompresi gambar & helper upload media
    │   ├── security.ts               # Hashing password, cookie sesi, & validasi URL/slug
    │   └── zipTemplate.ts            # Validasi/ekstraksi file ZIP & injeksi bridge HTML
    ├── middleware/
    │   └── auth.ts                   # Middleware `requireAuth` & `requireAdmin`
    ├── pages/
    │   ├── LandingPage.tsx           # Halaman utama publik & katalog tema
    │   ├── LoginPage.tsx             # Halaman masuk email & kata sandi
    │   ├── InvitationPage.tsx        # Halaman undangan publik (React & Iframe renderer)
    │   ├── ClientDashboard.tsx       # Dasbor pengelolaan undangan klien
    │   └── AdminDashboard.tsx        # Konsol Super Admin & pengunggah tema ZIP
    └── types/
        └── domain.ts                 # Tipe TypeScript domain aplikasi
```

---

## Skema Database PostgreSQL / Supabase

Seluruh data tersimpan dalam 9 tabel relasional di schema `public`:

| Tabel | Fungsi |
| --- | --- |
| `profiles` | Akun pengguna (`admin` & `client`), hash kata sandi, paket, dan status aktif. |
| `themes` | Katalog tema undangan (nama, slug, kategori, `component_key`, warna default, font). |
| `theme_files` | Penyimpanan file hasil ekstraksi `.zip` tema kustom (`file_path`, `mime_type`, `content_base64`). |
| `invitations` | Data utama undangan milik klien (slug, status, masa aktif, data mempelai, acara, cerita, kado, musik, konfigurasi). |
| `gallery_images` | Daftar foto galeri untuk tiap undangan. |
| `guests` | Daftar tamu undangan & status pengiriman pesan WhatsApp. |
| `rsvps` | Data konfirmasi kehadiran & ucapan doa dari tamu. |
| `site_settings` | Pengaturan global website (brand, kontak CS, hero, paket harga, FAQ). |
| `media_assets` | Penyimpanan aset gambar/audio yang diunggah melalui dasbor dan diakses via `/api/media/:id`. |

File `supabase/schema.sql` sudah mencakup pembuatan seluruh tabel, index, data awal (*seed*), serta pembuatan akun Super Admin bawaan melalui ekstensi `pgcrypto`.

---

## Konfigurasi Environment

Salin `.env.example` menjadi `.env` lalu isi variabel berikut:

```env
APP_URL="http://localhost:3000"
SUPABASE_DB_URL="postgresql://postgres.<project-ref>:<password>@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres"
SESSION_SECRET="isi-dengan-string-acak-minimal-32-karakter"
```

> **Catatan Koneksi Supabase**: Pastikan menggunakan string URI PostgreSQL (`postgresql://...`), bukan URL HTTP project Supabase (`https://...`). Parser di `src/db/index.ts` aman menangani karakter khusus seperti `@` pada password database.

---

## Instalasi & Menjalankan Aplikasi

1. **Instal dependensi**:
   ```bash
   npm install
   ```

2. **Siapkan database Supabase**:
   - Buka **SQL Editor** di Dashboard Supabase Anda.
   - Salin dan jalankan isi file `supabase/schema.sql` untuk membuat seluruh tabel dan akun admin awal.
   - *(Opsional untuk sinkronisasi Drizzle Kit)*: `npx drizzle-kit push --config=src/db/drizzle.config.ts`

3. **Jalankan mode pengembangan (port `3000`)**:
   ```bash
   npm run dev
   ```

4. **Pemeriksaan tipe TypeScript & Build produksi**:
   ```bash
   npm run lint
   npm run build
   npm start
   ```

---

## Panduan Template ZIP untuk Admin

Admin dapat menambahkan tema baru langsung dari menu **Admin Console → Manajemen Tema → Tambah Tema Baru** dengan mengunggah file `.zip`:

1. **Struktur ZIP**: Wajib memiliki `index.html` di root arsip (atau dalam satu folder pembungkus tunggal yang otomatis diratakan saat ekstraksi).
2. **Ekstensi yang Didukung**: `.html`, `.htm`, `.css`, `.js`, `.json`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.woff`, `.woff2`, `.ttf`, `.otf`, `.mp3`, `.wav`, `.ogg` (maksimal 250 file, total ukuran ekstrak hingga 25 MB, tanpa path traversal atau file tersembunyi).
3. **Penyajian Otomatis**: File disimpan di tabel `theme_files` dan dilayani melalui `/uploaded-templates/<slug-tema>/*`.
4. **Integrasi Data Otomatis**: Setiap `index.html` otomatis disisipi `/templates/shared/jigsatech-bridge.js`, sehingga template dapat membaca data live undangan klien (`window.__JIGSA_INVITATION__`) dan mengirim RSVP langsung ke endpoint `/api/public/invitations/:slug/rsvp` tanpa modifikasi kode backend.
5. **Preview Langsung**: Saat tema ZIP berhasil diunggah, server otomatis menyiapkan undangan demo (`demo-<slug-tema>`) jika belum ada agar bisa langsung diuji coba dari halaman utama maupun klien.

---

## Ringkasan Endpoint API

- **Publik & Aset**:
  - `GET /api/public/landing` — Data pengaturan website & katalog tema aktif.
  - `GET /api/public/invitations/:slug` — Detail undangan publik & ucapan RSVP yang terlihat.
  - `POST /api/public/invitations/:slug/rsvp` — Kirim konfirmasi kehadiran & ucapan tamu.
  - `GET /api/media/:id` — Mengambil gambar/audio unggahan dari tabel `media_assets`.
  - `GET /uploaded-templates/:slug/*` — Menyajikan file tema ZIP kustom dari database.
- **Autentikasi & Upload**:
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/account`
  - `GET /api/auth/bootstrap-status`, `POST /api/auth/bootstrap-admin` *(hanya aktif bila belum ada admin di database)*
  - `POST /api/uploads` — Unggah gambar/audio (wajib login).
- **Dasbor Klien** *(memerlukan sesi login)*:
  - `GET /api/client/workspace` — Data undangan, galeri, tamu, RSVP, dan tema aktif.
  - `PUT /api/client/invitation` — Simpan perubahan konten, tema, slug, dan pengaturan undangan.
  - `POST /api/client/gallery`, `DELETE /api/client/gallery/:id`
  - `POST /api/client/guests`, `PATCH /api/client/guests/:id`, `DELETE /api/client/guests/:id`
  - `PATCH /api/client/rsvps/:id`, `DELETE /api/client/rsvps/:id`
- **Admin Console** *(memerlukan role `admin`)*:
  - `GET /api/admin/overview`
  - `GET /api/admin/clients`, `POST /api/admin/clients`, `PATCH /api/admin/clients/:id`, `DELETE /api/admin/clients/:id`
  - `GET /api/admin/invitations`, `PATCH /api/admin/invitations/:id`
  - `GET /api/admin/themes`, `POST /api/admin/themes`, `PATCH /api/admin/themes/:id`, `DELETE /api/admin/themes/:id`
  - `GET /api/admin/settings`, `PUT /api/admin/settings`

---

## Autentikasi & Keamanan

- **Login Berbasis Database**: Autentikasi sepenuhnya memverifikasi email dan hash kata sandi pada tabel `profiles` di PostgreSQL/Supabase (tanpa penyedia login pihak ketiga).
- **Cookie Sesi Terproteksi**: Token sesi ditandatangani HMAC-SHA256 menggunakan `SESSION_SECRET` dan disimpan dalam cookie `HttpOnly`, `SameSite=Lax`.
- **Kontrol Akses Berbasis Role**: Rute `/admin/*` dan `/api/admin/*` dilindungi oleh middleware `requireAuth` dan `requireAdmin`, sedangkan rute klien selalu memverifikasi kepemilikan `userId` pada data undangan, galeri, tamu, dan RSVP.
