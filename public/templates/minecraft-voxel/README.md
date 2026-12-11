# Undangan Digital "Cherry Grove Wedding" — Tema Minecraft

Template undangan pernikahan digital interaktif 2.5D bertema **Minecraft Cherry Grove**, lengkap dengan karakter artikulasi halus, hotbar navigasi 5 slot, musik piano ambient bergaya C418, dan buku ucapan interaktif.

## Fitur Utama
- **Dunia Voxel 2.5D Interaktif**: Pegunungan bersalju bertangga, sungai biru voxel, lapisan tanah dengan bijih besi/emas/redstone/emerald/diamond, pohon Cherry Blossom & Oak, lebah Minecraft, dan rubah tidur.
- **Gerakan Karakter Halus & Responsif**: Karakter *blocky* dengan sendi kaki & tangan berartikulasi, fisika inersia scroll/sentuhan, kamera *look-ahead*, serta fitur klik langsung di jalan untuk berjalan.
- **Hotbar 5 Slot + Pintasan Keyboard (`1`–`5`)**:
  1. **Sambutan** (Lectern & Book dengan hitung mundur live & QS. Ar-Rum: 21)
  2. **Profil & Galeri** (Item Frame profil mempelai, kisah cinta pixel-art, & *Lightbox*)
  3. **Acara & RSVP** (Pemandu acara, jadwal, Google Maps, Simpan Kalender, & RSVP `localStorage`)
  4. **Kado & Amplop** (Double Chest rekening bank + salin cepat, kartu QRIS, & alamat Shulker Box)
  5. **Mempelai & Ucapan** (Quartz Gazebo dengan ucapan melayang & buku doa `localStorage`)
- **Musik Piano Ambient Offline**: Nada piano tenang bergaya C418 berbasis Web Audio API (atau ganti dengan MP3 pribadi di `js/config.js`).

---

## Cara Preview Langsung
1. Ekstrak `undangan-minecraft.zip`.
2. Buka folder `undangan-minecraft`.
3. Klik dua kali file **`index.html`** — langsung berjalan di browser tanpa server.

---

## Cara Mengubah Data Undangan
Edit satu file saja: **`js/config.js`**:
- Ubah nama mempelai (`couple.shortName`, `bride`, `groom`),
- Ubah tanggal acara & hitung mundur (`dateDisplay`, `dateFull`, `eventIsoDate`),
- Ubah jadwal, alamat venue, link Google Maps, nomor rekening, dan ucapan awal,
- Untuk memakai MP3 pribadi: taruh file di `assets/lagu.mp3` lalu isi `musicUrl: "assets/lagu.mp3"`.

## Link Tamu Personal
Tambahkan `?to=Nama+Tamu` di akhir URL, contoh:
`index.html?to=Budi+Santoso`
