/**
 * ============================================================================
 * KONFIGURASI UNDANGAN DIGITAL — "CHERRY GROVE WEDDING" (Tema Minecraft)
 * ============================================================================
 * Cara mengubah isi undangan:
 * 1. Buka file ini (js/config.js) dengan Notepad / VS Code.
 * 2. Ubah teks di dalam tanda kutip "..." sesuai data acara & mempelai Anda.
 * 3. Simpan file (Ctrl+S), lalu refresh browser.
 * ============================================================================
 */
window.WEDDING_CONFIG = {
  // Informasi utama mempelai & tanggal acara
  couple: {
    shortName: "Nadia & Raka",
    initials: "N & R",
    dateDisplay: "14 · 02 · 27",
    dateFull: "Minggu, 14 Februari 2027",
    // Format ISO untuk hitung mundur otomatis (YYYY-MM-DDTHH:mm:ss+07:00)
    eventIsoDate: "2027-02-14T08:30:00+07:00",
    bride: {
      name: "Nadia Larasati, S.Ars",
      parents: "Putri pertama dari Bpk. Hendra Wijaya & Ibu Sari Dewi",
      instagram: "@nadialarasati",
      bio: "Pembangun taman bunga sakura, penggemar teh melati sore, dan arsitek dunia blok."
    },
    groom: {
      name: "Raka Pratama, S.Kom",
      parents: "Putra kedua dari Bpk. Agus Santoso & Ibu Ratna Sari",
      instagram: "@rakapratama",
      bio: "Penjelajah bioma pegunungan, kolektor batu permata cyan, dan perangkai nada piano."
    }
  },

  // Nama tamu bawaan jika link dibuka tanpa parameter ?to=Nama+Tamu
  defaultGuest: "Petualang Undangan",

  // Kutipan pembuka (Landmark 1: Lectern & Book Sambutan)
  quote: {
    arabic: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
    translation:
      "\"Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.\"",
    source: "QS. Ar-Rum: 21"
  },

  // Rangkaian acara & lokasi (Landmark 3: Pemandu Acara & RSVP)
  events: [
    {
      title: "Akad Nikah",
      date: "Minggu, 14 Februari 2027",
      time: "08.30 – 10.30 WIB",
      place: "Paviliun Quartz Anggrek, Cherry Grove",
      address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor"
    },
    {
      title: "Resepsi Pernikahan",
      date: "Minggu, 14 Februari 2027",
      time: "11.30 – 14.30 WIB",
      place: "Gazebo Utama Tepi Danau, Cherry Grove",
      address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor"
    }
  ],
  venue: {
    name: "Biome Cherry Grove — Taman Danau Senja, Bogor",
    address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat 16122",
    mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor",
    calendarTitle: "Pernikahan Nadia & Raka (Cherry Grove)",
    calendarStartUtc: "20270214T013000Z",
    calendarEndUtc: "20270214T073000Z",
    calendarDetails: "Akad Nikah & Resepsi Pernikahan Nadia Larasati & Raka Pratama di Taman Danau Senja, Bogor."
  },

  // Kisah Cinta (Landmark 2: Item Frame Papan Cerita)
  story: [
    {
      chapter: "Hari ke-1 · 2022",
      title: "Pertemuan di Pondok Sakura",
      image: "assets/story-1.png",
      text: "Berawal dari beranda pondok kayu di bioma Cherry Grove yang hangat, obrolan sederhana berubah menjadi tawa tanpa henti hingga senja."
    },
    {
      chapter: "Hari ke-730 · 2024",
      title: "Menyeberangi Jembatan Senja",
      image: "assets/story-2.png",
      text: "Menyusuri jembatan kayu oak di atas sungai biru saat matahari kotak terbenam, kami belajar membangun dunia bersama selangkah demi selangkah."
    },
    {
      chapter: "Hari ke-1460 · 2026",
      title: "Berlian Janji di Bawah Lentera",
      image: "assets/story-3.png",
      text: "Di bawah langit berbintang dan pendar kunang-kunang malam, sebentuk cincin berlian cyan menjadi tanda janji suci untuk selamanya."
    }
  ],

  // Galeri Momen Bahagia (Landmark 2: Tab Galeri)
  gallery: [
    {
      image: "assets/story-4.png",
      caption: "Pagi cerah di gerbang Quartz Cherry Grove tepi danau."
    },
    {
      image: "assets/story-1.png",
      caption: "Beranda kayu tempat pertama kali kami berbagi cerita hangat."
    },
    {
      image: "assets/story-2.png",
      caption: "Menyeberangi jembatan sungai di bawah langit senja keemasan."
    },
    {
      image: "assets/story-3.png",
      caption: "Malam penuh bintang dan lentera saat lamaran sederhana terucap."
    }
  ],

  // Kado & Amplop Digital (Landmark 4: Double Chest & Shulker Cart)
  gifts: {
    note:
      "Doa restu Bapak/Ibu/Saudara/i merupakan harta paling berharga bagi kami. Apabila berkenan mengirim tanda kasih ke peti hadiah, dapat melalui rekening atau alamat berikut:",
    accounts: [
      {
        bank: "Bank Central Asia (BCA)",
        number: "0660 5806 97",
        holder: "a.n. Nadia Larasati"
      },
      {
        bank: "Bank Mandiri",
        number: "1330 0194 8210 5",
        holder: "a.n. Raka Pratama"
      }
    ],
    qrisLabel: "Nadia & Raka Wedding",
    qrisSub: "NMID: ID1027021408300 · Cherry Grove",
    shipping: {
      recipient: "Nadia Larasati / Raka Pratama",
      phone: "0812-3456-7890",
      address: "Jl. Melati Indah No. 24, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16125"
    }
  },

  // Ucapan & Doa Awal (Landmark 5: Quartz Gazebo Mempelai)
  initialWishes: [
    {
      name: "Ayu Lestari",
      city: "Bandung",
      message: "Selamat menempuh hidup baru Nadia & Raka! Semoga rumah tangganya kokoh bagai bedrock dan indah seperti Cherry Grove."
    },
    {
      name: "Dimas & Maya",
      city: "Jakarta",
      message: "Undangan tema Minecraft-nya keren banget! Sampai ketemu di Gazebo Danau nanti ya."
    },
    {
      name: "Keluarga Besar Wijaya",
      city: "Yogyakarta",
      message: "Barakallahu lakuma wa baraka 'alaikuma. Doa terbaik selalu menyertai Nadia dan Raka."
    },
    {
      name: "Sinta Pratiwi",
      city: "Bogor",
      message: "Selamat berbahagia kalian berdua! Semoga penuh berkah dan cinta selamanya."
    }
  ],

  // Opsional: isi dengan path file MP3 lokal (contoh: "assets/lagu.mp3").
  // Jika dikosongkan (""), undangan akan memutar musik piano ambient bergaya C418 secara offline.
  musicUrl: ""
};
