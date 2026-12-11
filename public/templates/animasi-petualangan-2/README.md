# Undangan Digital "Lembah Senja" — Painted Storybook Template

Template undangan pernikahan digital interaktif bernuansa dunia cerita cat air (*2.5D side-scrolling painted game world*), siap pakai tanpa proses build dan dapat dibuka langsung di browser.

## Fitur Utama
- **Dunia Cerita Interaktif 2.5D**: Tamu dapat berjalan menyusuri taman botani tepi danau menggunakan *mouse wheel*, *touch drag*, tombol panah `<` / `>`, keyboard, maupun **Mini-Map** yang dapat diklik langsung.
- **Siklus 4 Suasana Langit**: Pagi, Siang, Senja, dan Malam dengan bintang berkelip, lampion menyala, kelopak sakura berguguran, dan kunang-kunang.
- **Personalisasi Nama Tamu Otomatis**: Tambahkan `?to=Nama+Tamu` di akhir URL undangan.
- **5 Pemberhentian Utama + Easter Egg**:
  1. **Kotak Surat Sambutan** (Hitung mundur live & kutipan QS. Ar-Rum: 21)
  2. **Papan Cerita** (Profil Mempelai, Kisah Cinta, & Galeri Foto dengan *Lightbox*)
  3. **Rubah Taman Lucu** (Interaksi rahasia di tengah taman)
  4. **Pemandu Acara** (Jadwal Akad & Resepsi, Google Maps, Simpan ke Google Kalender, & Form RSVP tersimpan di `localStorage`)
  5. **Kereta Kado Floral** (Rekening transfer + tombol salin, kartu QRIS, & alamat pengiriman kado)
  6. **Gazebo Tepi Danau & Mempelai** (Ucapan melayang real-time & buku doa tamu)
- **Musik Latar Bawaan Offline**: Melodi kotak musik romantis berbasiskan Web Audio API (atau ganti dengan file MP3 milik Anda sendiri).

---

## Struktur Folder
```text
undangan-lembah-senja/
├── index.html          # Halaman utama undangan
├── README.md           # Panduan penggunaan
├── css/
│   └── style.css       # Tata letak & gaya visual
├── js/
│   ├── config.js       # <--- EDIT DATA UNDANGAN DI SINI
│   ├── audio.js        # Pengontrol musik latar
│   ├── world.js        # Mesin dunia kanvas 2.5D
│   └── app.js          # Logika modal, RSVP, ucapan, & hitung mundur
└── assets/             # Seluruh ilustrasi cat air (WEBP & SVG)
```

---

## Cara Preview Langsung
1. Ekstrak file ZIP.
2. Buka folder `undangan-lembah-senja`.
3. Klik dua kali file **`index.html`** — undangan langsung berjalan di browser (Chrome, Edge, Safari, atau Firefox) tanpa perlu server atau instalasi apa pun.

---

## Cara Mengubah Data Undangan
Semua teks, nama mempelai, tanggal, lokasi, kisah cinta, nomor rekening, dan ucapan awal berada di satu file saja: **`js/config.js`**.

1. Buka `js/config.js` menggunakan Notepad, Notepad++, atau VS Code.
2. Ubah nilai di dalam tanda kutip `""`, misalnya:
   - `shortName: "Nadia & Raka"`
   - `eventIsoDate: "2027-02-14T08:30:00+07:00"` *(untuk hitung mundur)*
   - `events` & `venue` *(waktu, tempat, dan link Google Maps)*
   - `gifts.accounts` & `gifts.shipping` *(rekening bank & alamat kado)*
3. Untuk mengganti musik bawaan dengan MP3 pribadi:
   - Salin file MP3 Anda ke folder `assets/` (misalnya `assets/lagu-kita.mp3`).
   - Isi `musicUrl: "assets/lagu-kita.mp3"` di bagian bawah `js/config.js`.
4. Untuk mengganti foto kisah cinta / galeri:
   - Simpan foto Anda di `assets/` lalu ubah path `"assets/story-1.svg"` menjadi path foto baru di `js/config.js`.

---

## Cara Membuat Link Nama Tamu Personal
Tambahkan parameter `?to=` setelah alamat undangan Anda, contoh:
- Lokal: `index.html?to=Budi+Santoso`
- Setelah online: `https://namaundangan.netlify.app/?to=Keluarga+Besar+Hendra`

---

## Cara Upload Gratis ke Internet
Karena template ini 100% statis (*HTML/CSS/JS*), Anda bisa meng-host-nya gratis dalam hitungan detik:
- **Netlify Drop**: Buka `https://app.netlify.com/drop` lalu seret (*drag & drop*) folder `undangan-lembah-senja` ke halaman tersebut.
- **GitHub Pages / Vercel**: Unggah isi folder `undangan-lembah-senja` ke repositori GitHub lalu aktifkan GitHub Pages atau hubungkan ke Vercel tanpa pengaturan build.
