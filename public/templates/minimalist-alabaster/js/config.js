/**
 * Konfigurasi Utama Undangan Digital Minimalist
 * --------------------------------------------------------------------------
 * Ubah data di bawah ini untuk menyesuaikan seluruh isi undangan
 * tanpa perlu mengedit file HTML.
 */

window.INVITATION_CONFIG = {
  couple: {
    monogram: "A & R",
    heroPhoto: "assets/images/hero-couple.svg",
    bride: {
      shortName: "Alya",
      fullName: "Alya Putri Mahendra",
      parents: "Putri pertama dari Bpk. Hendra Mahendra & Ibu Sari Dewi",
      instagram: "@alyamahendra",
      instagramUrl: "https://instagram.com/alyamahendra",
      photo: "assets/images/bride.svg",
    },
    groom: {
      shortName: "Raka",
      fullName: "Raka Pratama Wijaya",
      parents: "Putra kedua dari Bpk. Budi Wijaya & Ibu Ratna Sari",
      instagram: "@rakawijaya",
      instagramUrl: "https://instagram.com/rakawijaya",
      photo: "assets/images/groom.svg",
    },
  },

  // Tanggal acara utama (format ISO 8601 dengan zona waktu)
  eventDateISO: "2026-12-20T09:00:00+07:00",
  displayDate: "Sabtu, 20 Desember 2026",
  city: "Yogyakarta",

  quote: {
    text: "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.”",
    source: "Q.S. Ar-Rum : 21",
  },

  events: [
    {
      title: "Akad Nikah",
      date: "Sabtu, 20 Desember 2026",
      time: "09.00 – 10.30 WIB",
      venue: "Pendopo Ndalem Santri",
      address: "Jl. Taman Siswa No. 48, Mergangsan, Yogyakarta",
      dressCode: "Attire: Ivory, Sage, atau Earth Tone",
      mapUrl: "https://maps.google.com/?q=Yogyakarta",
    },
    {
      title: "Resepsi",
      date: "Sabtu, 20 Desember 2026",
      time: "11.30 – 14.30 WIB",
      venue: "Glasshouse Garden Pavilion",
      address: "Jl. Palagan Tentara Pelajar Km. 7, Sleman, Yogyakarta",
      dressCode: "Attire: Formal Minimalist / Warm Neutrals",
      mapUrl: "https://maps.google.com/?q=Sleman+Yogyakarta",
    },
  ],

  calendar: {
    title: "Pernikahan Alya & Raka",
    location: "Pendopo Ndalem Santri, Yogyakarta",
    description:
      "Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Anda untuk hadir dalam hari bahagia Alya & Raka.",
    startISO: "2026-12-20T09:00:00+07:00",
    endISO: "2026-12-20T14:30:00+07:00",
  },

  story: [
    {
      year: "2022",
      title: "Pertemuan Pertama",
      description:
        "Di sebuah ruang pameran arsitektur di Yogyakarta, percakapan singkat tentang kopi dan buku sketsa menjadi awal dari cerita panjang kami.",
    },
    {
      year: "2024",
      title: "Berjalan Bersama",
      description:
        "Dua tahun penuh tawa, jarak yang menguatkan, dan keyakinan bahwa pulang terbaik adalah saat bersama satu sama lain.",
    },
    {
      year: "2026",
      title: "Melangkah ke Pelaminan",
      description:
        "Dengan restu kedua orang tua dan keluarga, kami mantap mengikat janji suci untuk memulai babak kehidupan baru.",
    },
  ],

  gallery: [
    {
      src: "assets/images/gallery-1.svg",
      alt: "Potret prewedding Alya & Raka — Prelude",
      caption: "01 — Prelude",
      span: "tall",
    },
    {
      src: "assets/images/gallery-2.svg",
      alt: "Potret prewedding Alya & Raka — Promise",
      caption: "02 — Promise",
      span: "normal",
    },
    {
      src: "assets/images/gallery-3.svg",
      alt: "Potret prewedding Alya & Raka — Serenity",
      caption: "03 — Serenity",
      span: "normal",
    },
    {
      src: "assets/images/gallery-4.svg",
      alt: "Potret prewedding Alya & Raka — Stillness",
      caption: "04 — Stillness",
      span: "normal",
    },
    {
      src: "assets/images/gallery-5.svg",
      alt: "Potret prewedding Alya & Raka — Harmony",
      caption: "05 — Harmony",
      span: "normal",
    },
    {
      src: "assets/images/gallery-6.svg",
      alt: "Potret prewedding Alya & Raka — Forever",
      caption: "06 — Forever",
      span: "wide",
    },
  ],

  gifts: {
    intro:
      "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun apabila memberi merupakan ungkapan tanda kasih, Anda dapat menyampaikannya secara cashless melalui:",
    accounts: [
      {
        bank: "Bank Central Asia (BCA)",
        number: "1234567890",
        holder: "Alya Putri Mahendra",
      },
      {
        bank: "Bank Mandiri",
        number: "9876543210123",
        holder: "Raka Pratama Wijaya",
      },
    ],
    shipping: {
      recipient: "Alya Putri Mahendra",
      address: "Jl. Taman Siswa No. 48, Mergangsan, Yogyakarta 55151",
      phone: "0812-3456-7890",
    },
  },

  // Kosongkan `src` ("") untuk memakai melodi ambient bawaan (berfungsi offline tanpa file audio).
  // Isi dengan "assets/audio/music.mp3" jika Anda menambahkan file musik sendiri.
  audio: {
    src: "",
    label: "Latar Musik",
  },

  initialWishes: [
    {
      id: "seed-1",
      name: "Nadia Kusuma",
      attendance: "Hadir",
      guests: 2,
      message:
        "Selamat menempuh hidup baru Alya & Raka! Semoga selalu menjadi pasangan yang saling menenangkan dan penuh berkah.",
      createdAt: "2026-12-09T10:30:00+07:00",
    },
    {
      id: "seed-2",
      name: "Dimas & Tari",
      attendance: "Hadir",
      guests: 2,
      message:
        "Turut berbahagia untuk kalian berdua. Sampai bertemu di Yogyakarta ya!",
      createdAt: "2026-12-10T14:15:00+07:00",
    },
    {
      id: "seed-3",
      name: "Fajar Nugroho",
      attendance: "Berhalangan",
      guests: 1,
      message:
        "Mohon maaf belum bisa hadir langsung karena tugas luar kota, namun doa terbaik selalu menyertai Alya & Raka.",
      createdAt: "2026-12-11T08:45:00+07:00",
    },
  ],
};
