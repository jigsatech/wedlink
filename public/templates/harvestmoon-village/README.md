# Undangan Digital "Lembah Mineral" — Tema Harvest Moon

Template undangan pernikahan digital interaktif 2.5D bertema **Harvest Moon (Lembah Mineral / Blue Feather Wedding)**, lengkap dengan karakter artikulasi halus, kincir angin berputar, hewan ladang menggemaskan, musik pastoral Musim Semi, dan buku ucapan interaktif.

## Fitur Utama
- **Dunia Lembah Pastoral 2.5D**: Bukit Mother's Hill, rumah peternakan beratap merah di kejauhan, kincir angin berputar, bedengan lobak & stroberi, pohon apel & pinus bergoyang tertiup angin, serta sapi, anjing berbandana merah, dan ayam ladang.
- **Gerakan Karakter Halus & Responsif**: Sendi kaki & tangan artikulasi, fisika inersia scroll/sentuhan, kamera *look-ahead*, klik jalan ber-riak emas, serta rumput menekuk saat dilewati.
- **5 Pemberhentian + Hewan Ladang (Pintasan `1`–`5`)**:
  1. **Kotak Surat Merah** (`Sambutan` — hitung mundur live & QS. Ar-Rum: 21)
  2. **Papan Desa & Kebun** (`Profil & Galeri` — profil mempelai, kisah *Blue Feather*, & *Lightbox*)
  3. **Hewan Ladang** *(Easter egg — sapi, anjing & ayam melompat dengan hati kasih sayang)*
  4. **Pemandu Desa** (`Acara & RSVP` — jadwal, Google Maps, Simpan Kalender, & RSVP `localStorage`)
  5. **Shipping Bin & Kereta Panen** (`Kado & Amplop` — rekening bank + salin cepat, kartu QRIS, & alamat kado)
  6. **Kapel Putih Lembah Mineral** (`Mempelai & Ucapan` — mempelai dengan pin *Blue Feather*, ucapan melayang, & buku doa `localStorage`)
- **Musik Pastoral Musim Semi Offline**: Melodi petikan gitar & suling lembut (Web Audio API), atau bisa diganti MP3 sendiri lewat `js/config.js`.

---

## Cara Preview Langsung
1. Ekstrak `undangan-harvest-moon.zip`.
2. Buka folder `undangan-harvest-moon`.
3. Klik dua kali file **`index.html`** — langsung berjalan di browser tanpa server.

---

## Cara Mengubah Data Undangan
Edit satu file saja: **`js/config.js`**:
- Ubah nama mempelai (`couple.shortName`, `bride`, `groom`),
- Ubah tanggal & hitung mundur (`dateDisplay`, `dateFull`, `eventIsoDate`),
- Ubah jadwal, lokasi, link Google Maps, nomor rekening, kisah, dan ucapan awal,
- Untuk memakai MP3 pribadi: taruh file di `assets/lagu.mp3` lalu isi `musicUrl: "assets/lagu.mp3"`.

## Link Tamu Personal
Tambahkan `?to=Nama+Tamu` di akhir URL, contoh:
`index.html?to=Budi+Santoso`
