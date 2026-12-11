# Product Requirements Document (PRD): Platform Undangan Digital

## 1. Ringkasan Eksekutif

Platform ini adalah aplikasi web *Software-as-a-Service* (SaaS) untuk pembuatan dan pengelolaan undangan pernikahan digital berbasis web, mengacu pada model bisnis dan fitur dari `our-wedding.link`. Sistem dirancang dengan arsitektur *multi-role* menggunakan **React** sebagai frontend dan **Supabase** sebagai backend (*Database, Authentication, Storage, dan Edge Functions*).

**Tujuan Utama:**

* Memungkinkan **Admin** mengelola keseluruhan operasional website, katalog tema, pengaturan global, serta mendaftarkan dan mengelola akun **Client**.
* Memungkinkan **Client** (calon pengantin/EO) mengisi konten undangan, mengelola daftar tamu, memantau RSVP, dan membagikan tautan undangan personal secara mandiri.
* Memberikan pengalaman membuka undangan yang cepat, interaktif, dan *mobile-first* bagi **Tamu Undangan**.

---

## 2. Arsitektur Teknologi (Tech Stack)

| Komponen | Teknologi yang Disarankan | Fungsi |
| :--- | :--- | :--- |
| **Frontend Framework** | React (Vite + TypeScript) | SPA cepat, modular, dan mudah dikelola untuk Landing Page, Undangan, & Dashboard. |
| **Styling & UI** | Tailwind CSS + Shadcn/UI (atau Lucide Icons) | Pengembangan UI responsif dan komponen dashboard yang konsisten. |
| **Routing & State** | React Router DOM + TanStack Query / Zustand | Manajemen rute terproteksi (*Protected Routes*) dan *caching* data Supabase. |
| **Backend & Database** | Supabase (PostgreSQL) | Penyimpanan data relasional dengan keamanan *Row Level Security* (RLS). |
| **Autentikasi** | Supabase Auth | Login berbasis Email/Password dengan pemisahan role (`admin` & `client`). |
| **Penyimpanan Media** | Supabase Storage | Hosting foto pre-wedding, galeri, file audio (MP3), dan aset tema. |
| **Serverless Logic** | Supabase Edge Functions | Pembuatan akun Client baru oleh Admin secara aman (menggunakan `service_role` key tanpa keluar dari sesi Admin). |

---

## 3. Peran Pengguna (User Roles & Hak Akses)

1. **Admin (`role: 'admin'`):** Memiliki akses penuh ke seluruh sistem, termasuk pengaturan website global, manajemen tema, dan pembuatan akun Client.
2. **Client (`role: 'client'`):** Hanya dapat mengakses dan mengubah data undangan, galeri, daftar tamu, serta RSVP miliknya sendiri.
3. **Tamu / Publik (`anon`):** Dapat melihat Landing Page, membuka tautan undangan publik, serta mengirimkan konfirmasi kehadiran (RSVP) dan ucapan.

---

## 4. Arahan Desain UI/UX (Anti-"AI Slop" Guidelines)

Untuk memastikan tampilan website terlihat profesional, berkarakter, dan **tidak terkesan seperti template generik buatan AI (*AI slop*)**, pengembangan antarmuka wajib mengikuti prinsip berikut:

### A. Hindari Klise "AI Slop"
* **Tanpa Gradien Neon Generik:** Hindari penggunaan gradien ungu-biru-pink mencolok, efek *glow/neon shadow* berlebihan, atau latar belakang *dark mode* futuristik yang tidak relevan dengan industri pernikahan.
* **Tanpa Emoji Berlebihan di UI:** Jangan gunakan emoji sebagai pengganti ikon pada menu dashboard, judul fitur, atau tombol CTA. Gunakan ikon garis (*line icons*) yang konsisten seperti **Lucide Icons** (`strokeWidth={1.5}`).
* **Tanpa Teks Pemasaran Klise:** Hindari *copywriting* kaku atau berlebihan (seperti *"Revolusi undangan masa depan"*, *"Solusi all-in-one terbaik"*). Gunakan bahasa yang hangat, personal, dan langsung ke inti.

### B. Arah Visual Berdasarkan Area
1. **Landing Page & Halaman Undangan (Gaya Editorial & Timeless):**
   * Mengambil inspirasi dari majalah gaya hidup/pernikahan modern (seperti *Kinfolk* atau *Vogue Weddings*).
   * **Palet Warna:** Gunakan warna netral hangat dan organik (*Warm Ivory `#FAF8F5`*, *Charcoal `#1C1917`*, *Muted Sage*, *Terracotta*, atau *Champagne Gold*) dengan kontras yang nyaman dibaca.
   * **Whitespace & Ritme:** Berikan ruang kosong (*padding/margin*) yang lega. Hindari tata letak grid 3-kolom simetris yang berulang-ulang di setiap *section*; kombinasikan dengan tata letak asimetris, *split-screen*, atau tipografi besar (*editorial typography*).
2. **Dashboard Admin & Client (Gaya Clean & Utilitarian):**
   * Mengambil inspirasi dari aplikasi modern yang fokus pada produktivitas (seperti *Linear* atau *Stripe*).
   * Gunakan latar belakang terang bersih (`#FFFFFF` / `#F9FAFB`), garis batas tipis (*subtle border* `1px solid`), dan hierarki informasi yang jelas tanpa dekorasi yang mengganggu fokus pengguna saat mengisi data.

### C. Tipografi yang Berkarakter
* Jangan hanya mengandalkan satu font default (seperti Inter atau Roboto) untuk seluruh website.
* **Landing Page & Undangan:** Padukan font *Serif* elegan untuk judul (*Heading*) seperti **Cormorant Garamond**, **Playfair Display**, atau **Instrument Serif** dengan font *Sans-serif* modern untuk teks isi (*Body*) seperti **Plus Jakarta Sans** atau **DM Sans**.
* **Dashboard:** Gunakan *Sans-serif* yang sangat terbaca untuk angka dan tabel (seperti **Plus Jakarta Sans** atau **Geist**) dengan fitur `tabular-nums` untuk data statistik/RSVP.

### D. Mikro-interaksi & Aset Visual
* **Animasi Terukur:** Hindari animasi *bounce* atau efek *scroll-reveal* yang lambat dan berlebihan di setiap elemen. Gunakan transisi halus, organik, dan cepat (durasi `200ms–400ms` dengan kurva *easing* natural).
* **Kualitas Fotografi:** Gunakan foto *placeholder* editorial dengan pencahayaan natural dan rasio aspek konsisten. Hindari ilustrasi vektor 3D generik atau gambar hasil *generate* AI yang terlihat "plastik".

---

## 5. Spesifikasi Fitur: Halaman Publik

### A. Landing Page Utama (`/`)
* **Hero Section:** Penjelasan singkat produk dengan visual *preview* undangan asli di bingkai perangkat mobile, serta tombol CTA (Lihat Katalog / Pesan Sekarang).
* **Katalog Tema:** Daftar template undangan lengkap dengan filter kategori dan fitur *Live Preview*.
* **Daftar Paket & Harga:** Perbandingan fitur antar paket (misal: Basic, Premium, Exclusive) yang jelas dan transparan.
* **Fitur Unggulan & FAQ:** Informasi cara pemesanan dan keunggulan undangan digital.

### B. Halaman Undangan Digital (`/:slug` atau `/:slug?to=Nama+Tamu`)
* **Cover / Amplop Pembuka:** Menampilkan nama mempelai, nama tamu dinamis dari parameter URL (`?to=...`), dan tombol "Buka Undangan" (sekaligus memicu *autoplay* musik).
* **Profil Mempelai:** Foto, nama lengkap, nama orang tua, dan tautan media sosial.
* **Countdown & Detail Acara:** Hitung mundur waktu acara, jadwal (Akad & Resepsi), alamat lengkap, tombol *Save to Google Calendar*, dan integrasi Google Maps.
* **Love Story & Galeri:** Lini masa perjalanan cinta serta galeri foto/video *pre-wedding*.
* **Amplop Digital (Wedding Gift):** Nomor rekening bank / e-wallet dengan tombol *Copy*, serta opsi tampilan QRIS atau alamat pengiriman kado fisik.
* **RSVP & Buku Tamu:** Formulir konfirmasi kehadiran (Hadir/Tidak Hadir/Ragu), jumlah tamu, dan kolom ucapan/doa yang langsung tampil secara *real-time*.
* **Backsound Musik:** Pemutar audio mengambang (*floating button* Play/Pause).

---

## 6. Spesifikasi Fitur: Dashboard Admin (`/admin/*`)

Dashboard Admin menggunakan layout dan sidebar khusus untuk kontrol penuh atas platform.

| Menu Admin | Sub-Fitur & Fungsionalitas |
| :--- | :--- |
| **1. Dashboard Overview** | Statistik ringkas: total client aktif, total undangan terpublikasi, total tamu/RSVP di seluruh sistem, dan grafik pendaftaran terbaru. |
| **2. Manajemen Client (User)** | • **Tambah User Client:** Form input Email, Password awal, Nama Lengkap, Nomor WhatsApp, dan pilihan Paket/Tema.<br>• **Daftar Client:** Tabel pencarian, filter status (Aktif/Nonaktif/Expired), reset password, dan hapus akun.<br>• *Catatan Teknis:* Pembuatan user dilakukan via Supabase Edge Function agar sesi login Admin tidak tertimpa. |
| **3. Manajemen Undangan** | Melihat semua undangan milik client, mengubah status publikasi (*Draft / Published / Suspended*), mengatur masa aktif undangan, dan akses *Preview*. |
| **4. Manajemen Tema** | Menambah, mengedit, atau menonaktifkan tema/template undangan (nama tema, thumbnail preview, kategori, status aktif, dan konfigurasi warna/font default). |
| **5. Pengaturan Website (Global)** | • Identitas Brand: Nama website, logo, favicon, deskripsi SEO/Meta tags.<br>• Kontak & Sosial Media: Nomor WhatsApp CS (untuk tombol order), Instagram, Email.<br>• Manajemen Konten Landing Page: Edit teks Hero, daftar Paket Harga, dan FAQ. |
| **6. Pengaturan Akun Admin** | Ubah profil admin dan ganti password. |

---

## 7. Spesifikasi Fitur: Dashboard Client (`/dashboard/*`)

Dashboard Client hanya menampilkan menu yang relevan untuk mengelola undangan miliknya sendiri.

| Menu Client | Sub-Fitur & Fungsionalitas |
| :--- | :--- |
| **1. Beranda (Overview)** | Status undangan (*Aktif/Draft*), tautan utama undangan + tombol salin, serta ringkasan statistik (Total Tamu Diundang, Total Hadir, Tidak Hadir, Total Ucapan). |
| **2. Data Mempelai & Acara** | • Form biodata Mempelai Pria & Wanita (nama panggilan, nama lengkap, nama orang tua, foto, Instagram).<br>• Form jadwal acara (Akad, Resepsi, atau acara tambahan): tanggal, jam mulai-selesai, nama tempat, alamat, dan link Google Maps. |
| **3. Tampilan & Tema** | Memilih tema yang tersedia sesuai paket, mengganti foto sampul (*cover*), mengatur *slug* URL undangan (misal: `domain.com/budi-ani`), dan mengaktifkan/menonaktifkan section tertentu (misal: sembunyikan Love Story). |
| **4. Galeri, Love Story & Musik** | • Upload dan hapus foto galeri (terhubung ke Supabase Storage dengan batasan kuota/ukuran file).<br>• Tambah/edit/hapus cerita cinta (Judul, Tahun, Deskripsi).<br>• Pilih musik latar dari daftar default atau upload MP3 sendiri. |
| **5. Amplop Digital (Kado)** | Menambah/mengedit daftar rekening bank, e-wallet (Nama Bank, No. Rekening, Atas Nama), upload gambar QRIS, dan alamat kirim kado fisik. |
| **6. Buku Tamu & Generator Link** | • Input daftar nama tamu (manual atau impor massal/paste teks).<br>• **Auto-generate Link Personal:** Otomatis membuat tautan `?to=Nama+Tamu`.<br>• **Tombol Kirim WhatsApp:** Membuka WhatsApp dengan template pesan undangan yang bisa dikustomisasi oleh client. |
| **7. Daftar RSVP & Ucapan** | Tabel konfirmasi kehadiran tamu (filter: Hadir/Tidak Hadir), ekspor data ke CSV/Excel, dan moderasi ucapan (sembunyikan/hapus ucapan spam). |

---

## 8. Skema Database (Supabase PostgreSQL)

Berikut adalah rancangan tabel inti beserta relasinya:

1. **`profiles`** (Terhubung ke `auth.users`)
   * `id` (UUID, PK, FK -> `auth.users.id`), `full_name` (text), `phone` (text), `role` (enum: `'admin'`, `'client'`), `is_active` (boolean), `created_at` (timestamp).
2. **`themes`**
   * `id` (UUID, PK), `name` (text), `slug` (text, unique), `thumbnail_url` (text), `component_key` (text), `is_active` (boolean), `created_at` (timestamp).
3. **`invitations`**
   * `id` (UUID, PK), `user_id` (UUID, FK -> `profiles.id`), `theme_id` (UUID, FK -> `themes.id`), `slug` (text, unique), `status` (enum: `'draft'`, `'published'`, `'expired'`), `expires_at` (timestamp), `couple_data` (jsonb), `events_data` (jsonb), `love_story` (jsonb), `gifts_data` (jsonb), `music_url` (text), `section_config` (jsonb), `created_at` (timestamp).
4. **`gallery_images`**
   * `id` (UUID, PK), `invitation_id` (UUID, FK -> `invitations.id`), `image_url` (text), `caption` (text), `sort_order` (int).
5. **`guests`**
   * `id` (UUID, PK), `invitation_id` (UUID, FK -> `invitations.id`), `name` (text), `phone` (text), `group_name` (text), `is_sent` (boolean).
6. **`rsvps`**
   * `id` (UUID, PK), `invitation_id` (UUID, FK -> `invitations.id`), `guest_name` (text), `attendance` (enum: `'hadir'`, `'tidak_hadir'`, `'ragu'`), `guest_count` (int), `message` (text), `is_visible` (boolean), `created_at` (timestamp).
7. **`site_settings`**
   * `id` (int, PK), `site_name` (text), `logo_url` (text), `whatsapp_cs` (text), `pricing_plans` (jsonb), `faqs` (jsonb), `updated_at` (timestamp).

**Keamanan Row Level Security (RLS):**
* **Admin:** Policy mengizinkan `ALL` (*SELECT, INSERT, UPDATE, DELETE*) pada semua tabel jika `profiles.role = 'admin'`.
* **Client:** Policy hanya mengizinkan akses pada baris di `invitations`, `gallery_images`, `guests`, dan `rsvps` di mana `invitations.user_id = auth.uid()`.
* **Publik (`anon`):** Hanya diizinkan `SELECT` pada `invitations` (status `'published'`), `themes`, `gallery_images`, `site_settings`, dan `rsvps` (`is_visible = true`), serta `INSERT` pada `rsvps`.

---

## 9. Kebutuhan Non-Fungsional (NFR)

* **Mobile-First Design:** 90%+ tamu membuka undangan melalui ponsel (WhatsApp). Halaman undangan wajib memiliki performa tinggi, area sentuh nyaman (minimal `44x44px`), dan tampilan optimal di layar mobile.
* **Optimasi Media:** Kompresi gambar otomatis di sisi client (misal menggunakan `browser-image-compression`) sebelum diunggah ke Supabase Storage untuk menghemat kuota penyimpanan dan mempercepat *loading*.
* **SEO & Open Graph:** Metadata dinamis (`og:title`, `og:description`, `og:image`) agar saat tautan undangan dibagikan di WhatsApp, muncul *preview* foto dan nama mempelai. *(Catatan: Untuk SPA React murni, gunakan middleware/Edge Function di Vercel/Cloudflare agar crawler WhatsApp dapat membaca meta tag dinamis).*

---

## 10. Roadmap Pengembangan

* **Fase 1 (MVP):** Setup React + Supabase Auth/DB/RLS, Dashboard Admin (Pengaturan Global + Tambah User Client), Dashboard Client (Edit Data, Galeri, Generator Link WA, RSVP), 2-3 Tema Undangan siap pakai dengan desain editorial.
* **Fase 2 (Enhancement):** Tambah variasi tema, integrasi *Payment Gateway* (Midtrans/Xendit) untuk pendaftaran mandiri client, dan fitur QR Code Check-in tamu di lokasi acara.