/**
 * ============================================================================
 * KONFIGURASI UNDANGAN DIGITAL — "LEMBAAH SENJA" (Painted Storybook World)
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
      bio: "Pecinta lukisan cat air, teh melati sore hari, dan taman bunga botani."
    },
    groom: {
      name: "Raka Pratama, S.Kom",
      parents: "Putra kedua dari Bpk. Agus Santoso & Ibu Ratna Sari",
      instagram: "@rakapratama",
      bio: "Penikmat kopi tubruk pagi, fotografi alam, dan musik akustik senja."
    }
  },

  // Nama tamu bawaan jika link dibuka tanpa parameter ?to=Nama+Tamu
  defaultGuest: "Bapak/Ibu/Saudara/i",

  // Kutipan pembuka (Landmark 1: Kotak Surat Sambutan)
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
      place: "Paviliun Anggrek, Taman Danau Senja",
      address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor"
    },
    {
      title: "Resepsi Pernikahan",
      date: "Minggu, 14 Februari 2027",
      time: "11.30 – 14.30 WIB",
      place: "Gazebo Utama Tepi Danau, Taman Danau Senja",
      address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat",
      mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor"
    }
  ],
  venue: {
    name: "Taman Danau Senja, Bogor",
    address: "Jl. Raya Kebun Botani No. 18, Bogor Selatan, Jawa Barat 16122",
    mapsUrl: "https://maps.google.com/?q=Kebun+Raya+Bogor",
    calendarTitle: "Pernikahan Nadia & Raka",
    calendarStartUtc: "20270214T013000Z",
    calendarEndUtc: "20270214T073000Z",
    calendarDetails: "Akad Nikah & Resepsi Pernikahan Nadia Larasati & Raka Pratama di Taman Danau Senja, Bogor."
  },

  // Kisah Cinta (Landmark 2: Papan Cerita & Galeri)
  story: [
    {
      chapter: "Pertemuan Pertama · 2022",
      title: "Secangkir Teh di Teras Taman",
      image: "assets/story-1.svg",
      text: "Semua berawal dari pertemuan tak terduga di kafe botani yang tenang. Obrolan ringan tentang sketsa taman berubah menjadi tawa yang tak terasa hingga matahari beranjak tinggi."
    },
    {
      chapter: "Langkah Bersama · 2024",
      title: "Senja di Jembatan Teratai",
      image: "assets/story-2.svg",
      text: "Dua tahun berjalan beriringan melewati musim hujan dan kemarau, kami belajar saling mendengarkan, bertumbuh, dan menjaga hangatnya kebersamaan."
    },
    {
      chapter: "Janji Selamanya · 2026",
      title: "Di Bawah Lentera Wisteria",
      image: "assets/story-3.svg",
      text: "Di antara pendar kunang-kunang dan lentera taman senja, sebuah janji suci terucap untuk melangkah menuju babak hidup yang baru bersama."
    }
  ],

  // Galeri Momen Bahagia (Landmark 2: Tab Galeri)
  gallery: [
    {
      image: "assets/story-4.svg",
      caption: "Pagi yang cerah di tepi danau — tempat impian kecil kami dimulai."
    },
    {
      image: "assets/story-1.svg",
      caption: "Teras taman tempat pertama kali kami berbagi cerita dan secangkir teh."
    },
    {
      image: "assets/story-2.svg",
      caption: "Langkah tenang menyusuri jembatan kayu saat langit berwarna keemasan."
    },
    {
      image: "assets/story-3.svg",
      caption: "Malam penuh bintang dan lentera saat lamaran sederhana terucap."
    }
  ],

  // Kado & Amplop Digital (Landmark 4: Kereta Kado)
  gifts: {
    note:
      "Doa restu Bapak/Ibu/Saudara/i merupakan karunia terindah bagi kami. Namun apabila berkenan memberikan tanda kasih, dapat disalurkan melalui rekening atau alamat berikut:",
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
    qrisSub: "NMID: ID1027021408300 · Lembah Senja",
    shipping: {
      recipient: "Nadia Larasati / Raka Pratama",
      phone: "0812-3456-7890",
      address: "Jl. Melati Indah No. 24, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16125"
    }
  },

  // Ucapan & Doa Awal (Landmark 5: Gazebo Mempelai)
  initialWishes: [
    {
      name: "Ayu Lestari",
      city: "Bandung",
      message: "Selamat menempuh hidup baru Nadia & Raka! Semoga menjadi keluarga sakinah, mawaddah, warahmah selamanya."
    },
    {
      name: "Dimas & Maya",
      city: "Jakarta",
      message: "Undangan ceritanya cantik sekali! Sampai bertemu di Taman Danau Senja ya, bahagia selalu untuk kalian berdua."
    },
    {
      name: "Keluarga Besar Wijaya",
      city: "Yogyakarta",
      message: "Barakallahu lakuma wa baraka 'alaikuma. Doa terbaik menyertai setiap langkah rumah tangga Nadia dan Raka."
    },
    {
      name: "Sinta Pratiwi",
      city: "Bogor",
      message: "Akhirnya menuju pelaminan juga! Semoga hari bahagianya lancar, hangat, dan penuh berkah."
    }
  ],

  // Opsional: isi dengan path file MP3 lokal (contoh: "assets/lagu.mp3").
  // Jika dikosongkan (""), undangan akan memutar melodi kotak musik romantis bawaan secara offline.
  musicUrl: ""
};
