/**
 * Logika Interaktif Undangan Digital Minimalist
 * --------------------------------------------------------------------------
 * - Hidrasi konten otomatis dari window.INVITATION_CONFIG
 * - Personalisasi nama tamu dari query string (?to= atau ?kepada=)
 * - Cover pembuka + scroll unlock + musik latar (HTML5 audio atau Web Audio ambient)
 * - Hitung mundur real-time + unduh file kalender (.ics)
 * - Animasi scroll-reveal + active state navigasi mengambang
 * - Galeri Lightbox dengan navigasi keyboard & tombol
 * - Salin nomor rekening / alamat + notifikasi toast
 * - RSVP & Buku Ucapan dengan penyimpanan localStorage
 */

document.addEventListener("DOMContentLoaded", () => {
  const config = window.INVITATION_CONFIG;
  if (!config) return;

  const STORAGE_KEY = "undangan_minimalist_wishes_v1";

  // --------------------------------------------------------------------------
  // Utilitas Umum
  // --------------------------------------------------------------------------
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  let toastTimer = null;
  const toastEl = qs("#toast");

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  async function copyToClipboard(text, successLabel) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successLabel);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(successLabel);
    }
  }

  function formatRelativeDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Baru saja";
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 7) return `${diffDay} hari lalu`;
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  // --------------------------------------------------------------------------
  // 1. Hidrasi Data Pasangan, Kutipan, Acara, Cerita, Galeri, & Hadiah
  // --------------------------------------------------------------------------
  function hydrateBasicInfo() {
    const { couple, displayDate, city, quote } = config;
    const coupleShort = `${couple.bride.shortName} & ${couple.groom.shortName}`;

    document.title = `The Wedding of ${coupleShort}`;

    qsa('[data-bind="monogram"]').forEach((el) => {
      el.textContent = couple.monogram;
    });
    qsa('[data-bind="coverNames"]').forEach((el) => {
      el.textContent = coupleShort;
    });
    qsa('[data-bind="displayDate"]').forEach((el) => {
      el.textContent = displayDate;
    });
    qsa('[data-bind="heroEyebrow"]').forEach((el) => {
      el.textContent = `${city} · ${displayDate}`;
    });

    const heroNamesEl = qs("#hero-names");
    if (heroNamesEl) {
      heroNamesEl.textContent = "";
      heroNamesEl.appendChild(document.createTextNode(couple.bride.shortName + " "));
      const amp = document.createElement("span");
      amp.className = "amp";
      amp.textContent = "&";
      heroNamesEl.appendChild(amp);
      heroNamesEl.appendChild(document.createTextNode(" " + couple.groom.shortName));
    }

    const heroPhoto = qs("#hero-photo");
    if (heroPhoto && couple.heroPhoto) {
      heroPhoto.src = couple.heroPhoto;
      heroPhoto.alt = `Potret ${coupleShort}`;
    }

    // Quote
    const quoteTextEl = qs("#quote-text");
    const quoteSourceEl = qs("#quote-source");
    if (quoteTextEl) quoteTextEl.textContent = quote.text;
    if (quoteSourceEl) quoteSourceEl.textContent = quote.source;

    // Mempelai
    const fillPerson = (prefix, data, roleAlt) => {
      const photo = qs(`#${prefix}-photo`);
      const full = qs(`#${prefix}-fullname`);
      const parents = qs(`#${prefix}-parents`);
      const ig = qs(`#${prefix}-ig`);
      if (photo) {
        photo.src = data.photo;
        photo.alt = `${roleAlt} — ${data.fullName}`;
      }
      if (full) full.textContent = data.fullName;
      if (parents) parents.textContent = data.parents;
      if (ig) {
        ig.textContent = data.instagram;
        ig.href = data.instagramUrl || "#";
      }
    };

    fillPerson("bride", couple.bride, "Mempelai Wanita");
    fillPerson("groom", couple.groom, "Mempelai Pria");
  }

  function renderEvents() {
    const container = qs("#events-grid");
    if (!container || !Array.isArray(config.events)) return;
    container.textContent = "";

    config.events.forEach((ev) => {
      const card = document.createElement("article");
      card.className = "event-card reveal";

      const title = document.createElement("h3");
      title.className = "event-title";
      title.textContent = ev.title;

      const dateEl = document.createElement("p");
      dateEl.className = "event-detail";
      const dateStrong = document.createElement("strong");
      dateStrong.textContent = ev.date;
      dateEl.appendChild(dateStrong);

      const timeEl = document.createElement("p");
      timeEl.className = "event-detail";
      timeEl.textContent = ev.time;

      const venueEl = document.createElement("div");
      venueEl.className = "event-venue";
      venueEl.textContent = ev.venue;

      const addrEl = document.createElement("p");
      addrEl.className = "event-address";
      addrEl.textContent = ev.address;

      const dressEl = document.createElement("span");
      dressEl.className = "event-dresscode";
      dressEl.textContent = ev.dressCode;

      const mapBtn = document.createElement("a");
      mapBtn.className = "btn btn-outline btn-sm";
      mapBtn.href = ev.mapUrl;
      mapBtn.target = "_blank";
      mapBtn.rel = "noopener noreferrer";
      mapBtn.textContent = "Buka Google Maps";

      card.append(title, dateEl, timeEl, venueEl, addrEl, dressEl, mapBtn);
      container.appendChild(card);
    });
  }

  function renderStory() {
    const container = qs("#story-timeline");
    if (!container || !Array.isArray(config.story)) return;
    container.textContent = "";

    config.story.forEach((item) => {
      const row = document.createElement("article");
      row.className = "story-item reveal";

      const year = document.createElement("span");
      year.className = "story-year";
      year.textContent = item.year;

      const title = document.createElement("h3");
      title.className = "story-title";
      title.textContent = item.title;

      const desc = document.createElement("p");
      desc.className = "story-desc";
      desc.textContent = item.description;

      row.append(year, title, desc);
      container.appendChild(row);
    });
  }

  // --------------------------------------------------------------------------
  // 2. Galeri & Lightbox
  // --------------------------------------------------------------------------
  let activeGalleryIndex = 0;
  const lightboxEl = qs("#lightbox");
  const lightboxImg = qs("#lightbox-img");
  const lightboxCaption = qs("#lightbox-caption");

  function openLightbox(index) {
    if (!lightboxEl || !Array.isArray(config.gallery) || config.gallery.length === 0) return;
    activeGalleryIndex = (index + config.gallery.length) % config.gallery.length;
    const item = config.gallery[activeGalleryIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || item.caption || "Foto galeri";
    lightboxCaption.textContent = item.caption || "";
    lightboxEl.hidden = false;
    requestAnimationFrame(() => lightboxEl.classList.add("is-open"));
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove("is-open");
    setTimeout(() => {
      if (!lightboxEl.classList.contains("is-open")) {
        lightboxEl.hidden = true;
      }
    }, 280);
  }

  function renderGallery() {
    const container = qs("#gallery-grid");
    if (!container || !Array.isArray(config.gallery)) return;
    container.textContent = "";

    config.gallery.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-card reveal";
      if (item.span === "tall") btn.classList.add("is-tall");
      if (item.span === "wide") btn.classList.add("is-wide");
      btn.setAttribute("aria-label", `Buka foto: ${item.caption || idx + 1}`);

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt || `Galeri ${idx + 1}`;
      img.loading = "lazy";

      const cap = document.createElement("span");
      cap.className = "gallery-caption";
      cap.textContent = item.caption || "";

      btn.append(img, cap);
      btn.addEventListener("click", () => openLightbox(idx));
      container.appendChild(btn);
    });
  }

  function setupLightboxControls() {
    const closeBtn = qs("#lightbox-close");
    const prevBtn = qs("#lightbox-prev");
    const nextBtn = qs("#lightbox-next");

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => openLightbox(activeGalleryIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => openLightbox(activeGalleryIndex + 1));

    if (lightboxEl) {
      lightboxEl.addEventListener("click", (e) => {
        if (e.target === lightboxEl) closeLightbox();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (!lightboxEl || lightboxEl.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(activeGalleryIndex - 1);
      if (e.key === "ArrowRight") openLightbox(activeGalleryIndex + 1);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Hadiah Digital & Pengiriman Kado
  // --------------------------------------------------------------------------
  function renderGifts() {
    const introEl = qs("#gift-intro");
    const gridEl = qs("#gift-grid");
    const shippingBtn = qs("#toggle-shipping-btn");
    const shippingBody = qs("#gift-shipping-body");
    const { gifts } = config;
    if (!gifts) return;

    if (introEl) introEl.textContent = gifts.intro;

    if (gridEl && Array.isArray(gifts.accounts)) {
      gridEl.textContent = "";
      gifts.accounts.forEach((acc) => {
        const card = document.createElement("article");
        card.className = "gift-card reveal";

        const top = document.createElement("div");
        const bank = document.createElement("div");
        bank.className = "gift-bank";
        bank.textContent = acc.bank;

        const number = document.createElement("p");
        number.className = "gift-number";
        number.textContent = acc.number;

        const holder = document.createElement("p");
        holder.className = "gift-holder";
        holder.textContent = `a.n. ${acc.holder}`;

        top.append(bank, number, holder);

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn btn-outline btn-sm";
        copyBtn.textContent = "Salin Nomor Rekening";
        copyBtn.addEventListener("click", () => {
          copyToClipboard(acc.number, `Nomor rekening ${acc.bank} disalin`);
        });

        card.append(top, copyBtn);
        gridEl.appendChild(card);
      });
    }

    if (shippingBody && gifts.shipping) {
      shippingBody.textContent = "";
      const recipient = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = `Penerima: ${gifts.shipping.recipient}`;
      recipient.appendChild(strong);

      const addr = document.createElement("p");
      addr.textContent = `${gifts.shipping.address} · Telp: ${gifts.shipping.phone}`;

      const copyAddrBtn = document.createElement("button");
      copyAddrBtn.type = "button";
      copyAddrBtn.className = "btn btn-outline btn-sm";
      copyAddrBtn.textContent = "Salin Alamat Pengiriman";
      copyAddrBtn.addEventListener("click", () => {
        copyToClipboard(
          `${gifts.shipping.recipient} — ${gifts.shipping.address} (${gifts.shipping.phone})`,
          "Alamat pengiriman disalin"
        );
      });

      shippingBody.append(recipient, addr, copyAddrBtn);
    }

    if (shippingBtn && shippingBody) {
      shippingBtn.addEventListener("click", () => {
        const isHidden = shippingBody.hidden;
        shippingBody.hidden = !isHidden;
        shippingBtn.setAttribute("aria-expanded", String(isHidden));
        shippingBtn.textContent = isHidden
          ? "Sembunyikan Alamat Pengiriman"
          : "Lihat Alamat Pengiriman Kado Fisik";
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. Personalisasi Tamu (?to= / ?kepada=)
  // --------------------------------------------------------------------------
  function personalizeGuest() {
    const params = new URLSearchParams(window.location.search);
    const rawName = params.get("to") || params.get("kepada");
    const guestNameEl = qs("#guest-name");
    const rsvpNameInput = qs("#rsvp-name");

    if (rawName && rawName.trim().length > 0) {
      const cleanName = rawName.trim().slice(0, 80);
      if (guestNameEl) guestNameEl.textContent = cleanName;
      if (rsvpNameInput) rsvpNameInput.value = cleanName;
    }
  }

  // --------------------------------------------------------------------------
  // 5. Audio Latar (HTML5 Audio atau Melodi Ambient Web Audio API)
  // --------------------------------------------------------------------------
  const musicBtn = qs("#music-toggle");
  const htmlAudio = qs("#bg-audio");
  let isPlaying = false;
  let audioCtx = null;
  let ambientTimer = null;

  function playSoftChimeNote(ctx, freq) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 3.3);
  }

  function startAmbientLoop() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    // Nada pentatonik hangat (C4, E4, G4, B4, D5, E5)
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 392.0, 329.63, 493.88];
    let step = 0;

    playSoftChimeNote(audioCtx, notes[step % notes.length]);
    clearInterval(ambientTimer);
    ambientTimer = setInterval(() => {
      if (!isPlaying || !audioCtx) return;
      step += 1;
      playSoftChimeNote(audioCtx, notes[step % notes.length]);
    }, 1900);
    return true;
  }

  function stopAmbientLoop() {
    clearInterval(ambientTimer);
    ambientTimer = null;
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend();
    }
  }

  function syncMusicButton() {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
  }

  async function startMusic() {
    if (isPlaying) return;
    const customSrc = config.audio && config.audio.src ? config.audio.src.trim() : "";

    if (customSrc && htmlAudio) {
      if (!htmlAudio.getAttribute("src")) {
        htmlAudio.src = customSrc;
      }
      try {
        await htmlAudio.play();
        isPlaying = true;
      } catch {
        isPlaying = false;
      }
    } else {
      isPlaying = startAmbientLoop();
    }
    syncMusicButton();
  }

  function pauseMusic() {
    if (!isPlaying) return;
    const customSrc = config.audio && config.audio.src ? config.audio.src.trim() : "";
    if (customSrc && htmlAudio) {
      htmlAudio.pause();
    } else {
      stopAmbientLoop();
    }
    isPlaying = false;
    syncMusicButton();
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        startMusic();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. Sampul Pembuka (#cover)
  // --------------------------------------------------------------------------
  function setupCover() {
    const coverEl = qs("#cover");
    const openBtn = qs("#open-invitation-btn");
    if (!coverEl || !openBtn) return;

    openBtn.addEventListener("click", () => {
      coverEl.classList.add("is-opened");
      document.body.classList.remove("is-locked");
      startMusic();
      setTimeout(() => {
        coverEl.setAttribute("aria-hidden", "true");
      }, 950);
    });
  }

  // --------------------------------------------------------------------------
  // 7. Hitung Mundur & Simpan Kalender (.ics)
  // --------------------------------------------------------------------------
  function setupCountdown() {
    const targetTime = new Date(config.eventDateISO).getTime();
    const daysEl = qs("#cd-days");
    const hoursEl = qs("#cd-hours");
    const minutesEl = qs("#cd-minutes");
    const secondsEl = qs("#cd-seconds");
    const gridEl = qs("#countdown-grid");
    const doneEl = qs("#countdown-done");

    if (!daysEl || Number.isNaN(targetTime)) return;

    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    function tick() {
      const diff = targetTime - Date.now();
      if (diff <= 0) {
        if (gridEl) gridEl.hidden = true;
        if (doneEl) doneEl.hidden = false;
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
    }

    tick();
    setInterval(tick, 1000);
  }

  function setupCalendarDownload() {
    const btn = qs("#save-calendar-btn");
    if (!btn || !config.calendar) return;

    const toICSDate = (iso) => {
      const d = new Date(iso);
      return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    };

    btn.addEventListener("click", () => {
      const { title, location, description, startISO, endISO } = config.calendar;
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Undangan Digital Minimalist//ID",
        "BEGIN:VEVENT",
        `UID:${Date.now()}@undangan-minimalist`,
        `DTSTAMP:${toICSDate(new Date().toISOString())}`,
        `DTSTART:${toICSDate(startISO)}`,
        `DTEND:${toICSDate(endISO)}`,
        `SUMMARY:${title}`,
        `LOCATION:${location}`,
        `DESCRIPTION:${description}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "simpan-tanggal-pernikahan.ics";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("File kalender (.ics) berhasil diunduh");
    });
  }

  // --------------------------------------------------------------------------
  // 8. RSVP & Ucapan (localStorage)
  // --------------------------------------------------------------------------
  function loadWishes() {
    const seeds = Array.isArray(config.initialWishes) ? config.initialWishes : [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [...seeds];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...seeds];
    } catch {
      return [...seeds];
    }
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Abaikan jika penyimpanan browser dinonaktifkan
    }
  }

  function renderWishes(wishes) {
    const listEl = qs("#wishes-list");
    const totalEl = qs("#wishes-total");
    const attEl = qs("#wishes-attendance");
    if (!listEl) return;

    listEl.textContent = "";
    const presentCount = wishes.filter((w) => w.attendance === "Hadir").length;
    const absentCount = wishes.length - presentCount;

    if (totalEl) totalEl.textContent = `${wishes.length} Ucapan`;
    if (attEl) attEl.textContent = `${presentCount} Hadir · ${absentCount} Berhalangan`;

    wishes.forEach((wish) => {
      const item = document.createElement("article");
      item.className = "wish-item";

      const head = document.createElement("div");
      head.className = "wish-head";

      const author = document.createElement("span");
      author.className = "wish-author";
      author.textContent = wish.name;

      const badge = document.createElement("span");
      badge.className = "wish-badge";
      if (wish.attendance === "Hadir") {
        badge.classList.add("is-present");
        badge.textContent = `Hadir · ${wish.guests || 1} Org`;
      } else {
        badge.textContent = "Berhalangan";
      }

      head.append(author, badge);

      const text = document.createElement("p");
      text.className = "wish-text";
      text.textContent = wish.message;

      const time = document.createElement("span");
      time.className = "wish-time";
      time.textContent = formatRelativeDate(wish.createdAt);

      item.append(head, text, time);
      listEl.appendChild(item);
    });
  }

  function setupRsvpForm() {
    const form = qs("#rsvp-form");
    const guestCountGroup = qs("#guest-count-group");
    if (!form) return;

    let wishes = loadWishes();
    renderWishes(wishes);

    qsa('input[name="attendance"]', form).forEach((radio) => {
      radio.addEventListener("change", () => {
        if (guestCountGroup) {
          guestCountGroup.style.display = radio.value === "Hadir" && radio.checked ? "block" : "none";
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = qs("#rsvp-name", form);
      const messageInput = qs("#rsvp-message", form);
      const guestsSelect = qs("#rsvp-guests", form);
      const checkedAttendance = qs('input[name="attendance"]:checked', form);

      const name = nameInput ? nameInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";
      const attendance = checkedAttendance ? checkedAttendance.value : "Hadir";
      const guests = attendance === "Hadir" && guestsSelect ? Number(guestsSelect.value) || 1 : 0;

      if (!name || !message) {
        showToast("Mohon isi nama dan ucapan Anda");
        return;
      }

      const newWish = {
        id: `wish-${Date.now()}`,
        name,
        attendance,
        guests,
        message,
        createdAt: new Date().toISOString(),
      };

      wishes = [newWish, ...wishes];
      saveWishes(wishes);
      renderWishes(wishes);

      if (messageInput) messageInput.value = "";
      showToast("Terima kasih! Ucapan & RSVP Anda tersimpan");
    });
  }

  // --------------------------------------------------------------------------
  // 9. Scroll Reveal & Active Floating Navigation
  // --------------------------------------------------------------------------
  function setupObservers() {
    const revealEls = qsa(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      // Active state untuk navigasi mengambang
      const navLinks = qsa("#floating-nav a");
      const sectionIds = navLinks.map((a) => a.getAttribute("href")).filter(Boolean);
      const sections = sectionIds.map((id) => qs(id)).filter(Boolean);

      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetHref = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === targetHref);
              });
            }
          });
        },
        { rootMargin: "-40% 0px -50% 0px" }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  // --------------------------------------------------------------------------
  // Inisialisasi Semua Modul
  // --------------------------------------------------------------------------
  hydrateBasicInfo();
  renderEvents();
  renderStory();
  renderGallery();
  renderGifts();
  personalizeGuest();
  setupCover();
  setupCountdown();
  setupCalendarDownload();
  setupLightboxControls();
  setupRsvpForm();
  setupObservers();
});
