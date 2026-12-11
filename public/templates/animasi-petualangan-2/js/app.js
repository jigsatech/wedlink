/**
 * ============================================================================
 * APP CONTROLLER — "Lembah Senja"
 * Menghubungkan Dunia Kanvas, Audio, URL Tamu (?to=), Hitung Mundur,
 * 5 Modal Cerita, Lightbox Galeri, QRIS, RSVP, & Ucapan (localStorage).
 * ============================================================================
 */
(function () {
  var cfg = window.WEDDING_CONFIG;
  var STORAGE_RSVP = "lembah_senja_rsvp_v1";
  var STORAGE_WISHES = "lembah_senja_wishes_v1";

  var els = {
    preloader: document.getElementById("preloader"),
    preloaderBar: document.getElementById("preloader-bar"),
    coverScreen: document.getElementById("cover-screen"),
    coverCouple: document.getElementById("cover-couple"),
    coverDate: document.getElementById("cover-date"),
    coverGuest: document.getElementById("cover-guest-name"),
    btnStart: document.getElementById("btn-start"),
    charModal: document.getElementById("char-modal"),
    hud: document.getElementById("game-hud"),
    hudCouple: document.getElementById("hud-couple"),
    hudDate: document.getElementById("hud-date"),
    btnTime: document.getElementById("btn-time"),
    timeOrb: document.getElementById("time-orb"),
    timeLabel: document.getElementById("time-label"),
    btnMusic: document.getElementById("btn-music"),
    musicEq: document.getElementById("music-eq"),
    musicLabel: document.getElementById("music-label"),
    minimap: document.getElementById("minimap-bar"),
    floatingWishes: document.getElementById("floating-wishes"),
    actionPill: document.getElementById("action-pill"),
    actionPillText: document.getElementById("action-pill-text"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    btnSwitchChar: document.getElementById("btn-switch-char"),
    modalOverlay: document.getElementById("modal-overlay"),
    modalShell: document.getElementById("modal-shell"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close"),
    lightbox: document.getElementById("lightbox"),
    lbImg: document.getElementById("lb-img"),
    lbCaption: document.getElementById("lb-caption"),
    lbClose: document.getElementById("lb-close"),
    lbPrev: document.getElementById("lb-prev"),
    lbNext: document.getElementById("lb-next"),
    toast: document.getElementById("toast")
  };

  var guestName = resolveGuestName();
  var currentStop = null;
  var toastTimer = null;
  var countdownTimer = null;
  var wishCycleTimer = null;
  var lightboxIndex = 0;

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveGuestName() {
    try {
      var params = new URLSearchParams(window.location.search);
      var to = params.get("to") || params.get("tamu");
      if (to && to.trim()) return to.trim();
    } catch (_e) {}
    return cfg.defaultGuest || "Bapak/Ibu/Saudara/i";
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove("ls-hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.add("ls-hidden");
    }, 3200);
  }

  function copyText(text, label) {
    var clean = String(text || "").trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).then(
        function () { showToast((label || "Teks") + " berhasil disalin!"); },
        function () { fallbackCopy(clean, label); }
      );
    } else {
      fallbackCopy(clean, label);
    }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast((label || "Teks") + " berhasil disalin!");
    } catch (_e) {
      showToast("Salin manual: " + text);
    }
    document.body.removeChild(ta);
  }

  function getStoredWishes() {
    var base = (cfg.initialWishes || []).slice();
    try {
      var raw = localStorage.getItem(STORAGE_WISHES);
      if (raw) {
        var extra = JSON.parse(raw);
        if (Array.isArray(extra)) {
          return extra.concat(base);
        }
      }
    } catch (_e) {}
    return base;
  }

  function saveWish(wish) {
    try {
      var raw = localStorage.getItem(STORAGE_WISHES);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];
      list.unshift(wish);
      localStorage.setItem(STORAGE_WISHES, JSON.stringify(list));
    } catch (_e) {}
  }

  function getStoredRsvp() {
    try {
      var raw = localStorage.getItem(STORAGE_RSVP);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

  function saveRsvp(data) {
    try {
      localStorage.setItem(STORAGE_RSVP, JSON.stringify(data));
    } catch (_e) {}
  }

  function buildGoogleCalendarUrl() {
    var v = cfg.venue || {};
    var params = new URLSearchParams({
      action: "TEMPLATE",
      text: v.calendarTitle || "Pernikahan " + cfg.couple.shortName,
      dates: (v.calendarStartUtc || "20270214T013000Z") + "/" + (v.calendarEndUtc || "20270214T073000Z"),
      details: v.calendarDetails || "",
      location: v.address || v.name || ""
    });
    return "https://calendar.google.com/calendar/render?" + params.toString();
  }

  // --------------------------------------------------------------------------
  // World Engine Initialization
  // --------------------------------------------------------------------------
  els.coverCouple.textContent = cfg.couple.shortName;
  els.coverDate.textContent = cfg.couple.dateDisplay;
  els.coverGuest.textContent = guestName;
  els.hudCouple.textContent = cfg.couple.shortName;
  els.hudDate.textContent = cfg.couple.dateDisplay;

  var world = new window.PaintedWorldEngine(document.getElementById("world-canvas"), {
    isOverlayOpen: function () {
      return (
        !els.modalOverlay.classList.contains("ls-hidden") ||
        !els.charModal.classList.contains("ls-hidden") ||
        !els.lightbox.classList.contains("ls-hidden")
      );
    },
    onStopChange: function (stop) {
      currentStop = stop;
      if (stop) {
        els.actionPillText.textContent = stop.action;
        els.actionPill.classList.remove("ls-hidden");
      } else {
        els.actionPill.classList.add("ls-hidden");
      }
      updateMinimapActive(stop ? stop.id : null);
    },
    onCoupleZoneChange: function (inZone) {
      if (inZone) {
        renderFloatingWishes();
        els.floatingWishes.classList.remove("ls-hidden");
      } else {
        els.floatingWishes.classList.add("ls-hidden");
      }
    },
    onTimeChange: function (phase) {
      els.timeLabel.textContent = phase.label;
      els.timeOrb.className = "ls-time-orb ls-orb-" + phase.id;
      if (phase.isNight) {
        els.hud.classList.add("is-night");
      } else {
        els.hud.classList.remove("is-night");
      }
    },
    onTriggerStop: function (stopId) {
      triggerLandmark(stopId);
    }
  });

  world.loadAssets(function (pct) {
    els.preloaderBar.style.width = Math.max(12, pct) + "%";
  }).then(function () {
    els.preloaderBar.style.width = "100%";
    world.start();
    setTimeout(function () {
      els.preloader.classList.add("is-done");
      setTimeout(function () {
        els.preloader.classList.add("ls-hidden");
      }, 450);
    }, 280);
  });

  // --------------------------------------------------------------------------
  // Cover, Character Picker & Audio
  // --------------------------------------------------------------------------
  window.WeddingAudio.onChange = function (playing) {
    if (playing) {
      els.musicEq.classList.remove("ls-eq-off");
      els.musicLabel.textContent = "Musik";
    } else {
      els.musicEq.classList.add("ls-eq-off");
      els.musicLabel.textContent = "Hening";
    }
  };

  els.btnStart.addEventListener("click", function () {
    els.coverScreen.classList.add("ls-hidden");
    els.charModal.classList.remove("ls-hidden");
    window.WeddingAudio.start();
  });

  document.querySelectorAll(".ls-char-option").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var charType = btn.getAttribute("data-char");
      world.setCharacter(charType);
      els.charModal.classList.add("ls-hidden");
      els.hud.classList.remove("ls-hidden");
      if (world.mode === "cover") {
        world.enterWorld();
        showToast("Selamat datang, " + guestName + "! Jalan santai menyusuri lembah.");
      } else {
        showToast("Karakter diganti menjadi " + (charType === "woman" ? "Tamu Wanita" : "Tamu Pria"));
      }
    });
  });

  els.btnSwitchChar.addEventListener("click", function () {
    els.charModal.classList.remove("ls-hidden");
  });

  els.btnTime.addEventListener("click", function () {
    var phase = world.cycleTimePhase();
    showToast("Suasana waktu: " + phase.label);
  });

  els.btnMusic.addEventListener("click", function () {
    var nowPlaying = window.WeddingAudio.toggle();
    showToast(nowPlaying ? "Musik latar diputar" : "Musik latar dijeda");
  });

  // Mini-Map navigation
  els.minimap.querySelectorAll(".ls-map-node").forEach(function (node) {
    node.addEventListener("click", function () {
      var stopId = node.getAttribute("data-stop");
      world.walkToStop(stopId);
    });
  });

  function updateMinimapActive(stopId) {
    els.minimap.querySelectorAll(".ls-map-node").forEach(function (node) {
      if (node.getAttribute("data-stop") === stopId) {
        node.classList.add("is-active");
      } else {
        node.classList.remove("is-active");
      }
    });
  }

  // Bottom directional buttons (tap & press-hold)
  function bindWalkHold(btn, dir) {
    var holding = false;
    var holdStartAt = 0;
    var lastHoldMs = 0;
    var startHold = function (e) {
      e.preventDefault();
      holding = true;
      holdStartAt = performance.now();
      world.setHoldDirection(dir);
    };
    var endHold = function () {
      if (holding) {
        holding = false;
        lastHoldMs = performance.now() - holdStartAt;
        world.setHoldDirection(0);
      }
    };
    btn.addEventListener("mousedown", startHold);
    btn.addEventListener("touchstart", startHold, { passive: false });
    window.addEventListener("mouseup", endHold);
    window.addEventListener("touchend", endHold);
    btn.addEventListener("click", function () {
      if (lastHoldMs < 180) {
        world.moveBy(dir * 95);
      }
      lastHoldMs = 0;
    });
  }

  bindWalkHold(els.btnPrev, -1);
  bindWalkHold(els.btnNext, 1);

  els.actionPill.addEventListener("click", function () {
    if (currentStop) {
      triggerLandmark(currentStop.id);
    }
  });

  // --------------------------------------------------------------------------
  // Floating Guest Wishes near Gazebo
  // --------------------------------------------------------------------------
  var wishOffset = 0;
  function renderFloatingWishes() {
    var wishes = getStoredWishes();
    if (!wishes.length) return;
    var pair = [];
    for (var i = 0; i < Math.min(2, wishes.length); i++) {
      pair.push(wishes[(wishOffset + i) % wishes.length]);
    }
    els.floatingWishes.innerHTML = pair
      .map(function (w) {
        return (
          '<div class="ls-wish-bubble">' +
          '<div class="ls-wish-bubble-head">' +
          '<span class="ls-wish-bubble-author">' + escapeHtml(w.name) + "</span>" +
          '<span class="ls-wish-bubble-city">' + escapeHtml(w.city || "Tamu") + "</span>" +
          "</div>" +
          "<p>“" + escapeHtml(w.message) + "”</p>" +
          "</div>"
        );
      })
      .join("");
  }

  wishCycleTimer = setInterval(function () {
    if (!els.floatingWishes.classList.contains("ls-hidden")) {
      wishOffset += 1;
      renderFloatingWishes();
    }
  }, 5500);

  // --------------------------------------------------------------------------
  // Landmark Modal Triggers
  // --------------------------------------------------------------------------
  function triggerLandmark(stopId) {
    if (stopId === "fox") {
      world.triggerFoxHearts();
      showToast("Rubah kecil menggeliat hangat~ Mempelai menunggumu di Gazebo Danau!");
      return;
    }
    openModal(stopId);
  }

  function closeModal() {
    els.modalOverlay.classList.add("ls-hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    // Remove floating avatar if present
    var prevAvatar = els.modalShell.querySelector(".ls-modal-avatar");
    if (prevAvatar) prevAvatar.remove();
    els.modalShell.classList.remove("has-avatar");
  }

  els.modalClose.addEventListener("click", closeModal);
  els.modalOverlay.addEventListener("click", function (e) {
    if (e.target === els.modalOverlay) closeModal();
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!els.lightbox.classList.contains("ls-hidden")) {
        closeLightbox();
      } else if (!els.modalOverlay.classList.contains("ls-hidden")) {
        closeModal();
      }
    }
  });

  function setModalAvatar(src, isWide) {
    var prev = els.modalShell.querySelector(".ls-modal-avatar");
    if (prev) prev.remove();
    if (!src) {
      els.modalShell.classList.remove("has-avatar");
      return;
    }
    els.modalShell.classList.add("has-avatar");
    var img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "ls-modal-avatar" + (isWide ? " ls-modal-avatar-wide" : "");
    els.modalShell.insertBefore(img, els.modalClose);
  }

  function openModal(stopId) {
    setModalAvatar(null);
    if (stopId === "greeting") {
      renderGreetingModal();
    } else if (stopId === "story") {
      renderStoryModal();
    } else if (stopId === "rsvp") {
      setModalAvatar("assets/avatar-usher.svg", false);
      renderRsvpModal();
    } else if (stopId === "gift") {
      renderGiftModal();
    } else if (stopId === "couple") {
      setModalAvatar("assets/avatar-couple.svg", true);
      renderCoupleModal();
    }
    els.modalOverlay.classList.remove("ls-hidden");
    els.modalBody.scrollTop = 0;
  }

  // --------------------------------------------------------------------------
  // Modal 1: Sambutan & Hitung Mundur
  // --------------------------------------------------------------------------
  function renderGreetingModal() {
    els.modalBody.innerHTML =
      '<div class="ls-soft-box" style="text-align:center;">' +
      '<span class="ls-guest-label">Kepada Yth. Bapak/Ibu/Saudara/i</span>' +
      '<div style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;margin-top:4px;">' + escapeHtml(guestName) + "</div>" +
      "</div>" +
      '<div class="ls-modal-header" style="margin-bottom:10px;">' +
      '<p class="ls-eyebrow-sm">Menuju Hari Bahagia</p>' +
      '<h3 class="ls-modal-title">' + escapeHtml(cfg.couple.shortName) + "</h3>" +
      '<p class="ls-modal-sub">' + escapeHtml(cfg.couple.dateFull) + "</p>" +
      "</div>" +
      '<div class="ls-countdown" id="cd-grid">' +
      '<div class="ls-cd-cell"><span class="ls-cd-num" id="cd-d">00</span><span class="ls-cd-lbl">Hari</span></div>' +
      '<div class="ls-cd-cell"><span class="ls-cd-num" id="cd-h">00</span><span class="ls-cd-lbl">Jam</span></div>' +
      '<div class="ls-cd-cell"><span class="ls-cd-num" id="cd-m">00</span><span class="ls-cd-lbl">Menit</span></div>' +
      '<div class="ls-cd-cell"><span class="ls-cd-num" id="cd-s">00</span><span class="ls-cd-lbl">Detik</span></div>' +
      "</div>" +
      '<div class="ls-soft-box">' +
      '<p class="ls-quote-arabic">' + escapeHtml(cfg.quote.arabic) + "</p>" +
      '<p class="ls-quote-text">' + escapeHtml(cfg.quote.translation) + "</p>" +
      '<p class="ls-quote-src">— ' + escapeHtml(cfg.quote.source) + " —</p>" +
      "</div>" +
      '<button type="button" id="btn-greeting-ok" class="ls-btn-primary ls-btn-full">Lanjutkan Perjalanan</button>';

    startCountdown();
    document.getElementById("btn-greeting-ok").addEventListener("click", function () {
      closeModal();
      world.walkToStop("story");
    });
  }

  function startCountdown() {
    var targetMs = new Date(cfg.couple.eventIsoDate).getTime();
    var tick = function () {
      var dEl = document.getElementById("cd-d");
      if (!dEl) return;
      var diff = Math.max(0, targetMs - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      dEl.textContent = String(d).padStart(2, "0");
      document.getElementById("cd-h").textContent = String(h).padStart(2, "0");
      document.getElementById("cd-m").textContent = String(m).padStart(2, "0");
      document.getElementById("cd-s").textContent = String(s).padStart(2, "0");
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  // --------------------------------------------------------------------------
  // Modal 2: Profil Mempelai, Kisah Cinta & Galeri Foto
  // --------------------------------------------------------------------------
  function renderStoryModal() {
    var bride = cfg.couple.bride;
    var groom = cfg.couple.groom;

    var profilesHtml =
      '<div class="ls-soft-box ls-couple-profile">' +
      '<p class="ls-eyebrow-sm">Mempelai Wanita</p>' +
      '<h4 class="ls-profile-name">' + escapeHtml(bride.name) + "</h4>" +
      '<p class="ls-profile-parents">' + escapeHtml(bride.parents) + "</p>" +
      '<p class="ls-profile-bio">' + escapeHtml(bride.bio) + "</p>" +
      '<span class="ls-ig-chip">' + escapeHtml(bride.instagram) + "</span>" +
      "</div>" +
      '<div style="text-align:center;font-family:var(--font-script);font-size:1.7rem;color:var(--accent-rose);margin:-4px 0 10px;">&amp;</div>' +
      '<div class="ls-soft-box ls-couple-profile">' +
      '<p class="ls-eyebrow-sm">Mempelai Pria</p>' +
      '<h4 class="ls-profile-name">' + escapeHtml(groom.name) + "</h4>" +
      '<p class="ls-profile-parents">' + escapeHtml(groom.parents) + "</p>" +
      '<p class="ls-profile-bio">' + escapeHtml(groom.bio) + "</p>" +
      '<span class="ls-ig-chip">' + escapeHtml(groom.instagram) + "</span>" +
      "</div>";

    var storyHtml =
      '<div class="ls-story-list">' +
      cfg.story
        .map(function (item) {
          return (
            '<article class="ls-story-card">' +
            '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" />' +
            '<div class="ls-story-caption">' +
            '<span class="ls-story-chapter">' + escapeHtml(item.chapter) + "</span>" +
            "<h4>" + escapeHtml(item.title) + "</h4>" +
            "<p>" + escapeHtml(item.text) + "</p>" +
            "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>";

    var galleryHtml =
      '<p class="ls-muted-center" style="margin-bottom:10px;">Ketuk foto untuk melihat ilustrasi dalam ukuran penuh.</p>' +
      '<div class="ls-gallery-grid">' +
      cfg.gallery
        .map(function (g, idx) {
          return (
            '<button type="button" class="ls-gallery-item" data-gal-idx="' + idx + '">' +
            '<img src="' + escapeHtml(g.image) + '" alt="' + escapeHtml(g.caption) + '" />' +
            "</button>"
          );
        })
        .join("") +
      "</div>";

    els.modalBody.innerHTML =
      '<div class="ls-modal-header">' +
      '<p class="ls-eyebrow-sm">Tentang Kami</p>' +
      '<h3 class="ls-modal-title">Profil &amp; Kisah</h3>' +
      "</div>" +
      '<div class="ls-tabs" role="tablist">' +
      '<button type="button" class="ls-tab-btn is-active" data-tab="profil">Mempelai</button>' +
      '<button type="button" class="ls-tab-btn" data-tab="kisah">Kisah Cinta</button>' +
      '<button type="button" class="ls-tab-btn" data-tab="galeri">Galeri</button>' +
      "</div>" +
      '<div id="pane-profil">' + profilesHtml + "</div>" +
      '<div id="pane-kisah" class="ls-hidden">' + storyHtml + "</div>" +
      '<div id="pane-galeri" class="ls-hidden">' + galleryHtml + "</div>";

    var tabBtns = els.modalBody.querySelectorAll(".ls-tab-btn");
    tabBtns.forEach(function (tb) {
      tb.addEventListener("click", function () {
        var t = tb.getAttribute("data-tab");
        tabBtns.forEach(function (x) { x.classList.remove("is-active"); });
        tb.classList.add("is-active");
        document.getElementById("pane-profil").classList.toggle("ls-hidden", t !== "profil");
        document.getElementById("pane-kisah").classList.toggle("ls-hidden", t !== "kisah");
        document.getElementById("pane-galeri").classList.toggle("ls-hidden", t !== "galeri");
        els.modalBody.scrollTop = 0;
      });
    });

    els.modalBody.querySelectorAll(".ls-gallery-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(parseInt(btn.getAttribute("data-gal-idx"), 10) || 0);
      });
    });
  }

  // Lightbox Controls
  function openLightbox(idx) {
    lightboxIndex = (idx + cfg.gallery.length) % cfg.gallery.length;
    var item = cfg.gallery[lightboxIndex];
    els.lbImg.src = item.image;
    els.lbImg.alt = item.caption;
    els.lbCaption.textContent = item.caption;
    els.lightbox.classList.remove("ls-hidden");
  }

  function closeLightbox() {
    els.lightbox.classList.add("ls-hidden");
  }

  els.lbClose.addEventListener("click", closeLightbox);
  els.lbPrev.addEventListener("click", function () { openLightbox(lightboxIndex - 1); });
  els.lbNext.addEventListener("click", function () { openLightbox(lightboxIndex + 1); });
  els.lightbox.addEventListener("click", function (e) {
    if (e.target === els.lightbox) closeLightbox();
  });

  // --------------------------------------------------------------------------
  // Modal 3: Jadwal Acara, Peta & Form RSVP
  // --------------------------------------------------------------------------
  function renderRsvpModal() {
    var saved = getStoredRsvp();
    var eventsHtml = cfg.events
      .map(function (ev) {
        return (
          '<div class="ls-soft-box" style="text-align:center;">' +
          '<h4 class="ls-event-title">' + escapeHtml(ev.title) + "</h4>" +
          '<p class="ls-event-meta">' + escapeHtml(ev.date) + "</p>" +
          '<p class="ls-event-meta"><strong>' + escapeHtml(ev.time) + "</strong></p>" +
          '<p class="ls-event-addr">' + escapeHtml(ev.place) + "<br/>" + escapeHtml(ev.address) + "</p>" +
          "</div>"
        );
      })
      .join("");

    var savedBanner = saved
      ? '<div class="ls-soft-box" style="border-color:var(--accent-sage);background:#eef5f0;">' +
        '<strong style="font-size:0.84rem;color:var(--accent-sage);">RSVP Anda Tersimpan</strong>' +
        '<p style="margin:4px 0 0;font-size:0.8rem;">' + escapeHtml(saved.name) + " · " + escapeHtml(saved.status) + " (" + escapeHtml(saved.guests) + " tamu)</p>" +
        "</div>"
      : "";

    els.modalBody.innerHTML =
      '<div class="ls-modal-header">' +
      '<p class="ls-eyebrow-sm">Halo, ' + escapeHtml(guestName) + "!</p>" +
      '<h3 class="ls-modal-title">Rangkaian Acara</h3>' +
      '<p class="ls-modal-sub">Kami menanti kehadiran hangatmu di hari bahagia kami.</p>' +
      "</div>" +
      eventsHtml +
      '<div class="ls-dashed-box">' +
      '<strong style="font-family:var(--font-serif);font-size:1.12rem;">' + escapeHtml(cfg.venue.name) + "</strong>" +
      '<p class="ls-event-addr" style="margin-top:4px;">' + escapeHtml(cfg.venue.address) + "</p>" +
      '<div class="ls-btn-row">' +
      '<a href="' + escapeHtml(cfg.venue.mapsUrl) + '" target="_blank" rel="noopener" class="ls-btn-secondary">Buka Google Maps</a>' +
      '<a href="' + escapeHtml(buildGoogleCalendarUrl()) + '" target="_blank" rel="noopener" class="ls-btn-secondary">Simpan ke Kalender</a>' +
      "</div>" +
      "</div>" +
      savedBanner +
      '<div id="rsvp-cta-wrap" class="ls-btn-row">' +
      '<button type="button" id="btn-show-rsvp" class="ls-btn-primary ls-btn-full">Konfirmasi Kehadiran (RSVP)</button>' +
      "</div>" +
      '<form id="rsvp-form" class="ls-form ls-hidden">' +
      '<div class="ls-field"><label for="rsvp-name">Nama Lengkap</label>' +
      '<input id="rsvp-name" type="text" required value="' + escapeHtml(saved ? saved.name : (guestName === cfg.defaultGuest ? "" : guestName)) + '" placeholder="Contoh: Budi Santoso" /></div>' +
      '<div class="ls-field"><label for="rsvp-wa">Nomor WhatsApp</label>' +
      '<input id="rsvp-wa" type="tel" required value="' + escapeHtml(saved ? saved.whatsapp : "") + '" placeholder="0812xxxxxxxx" /></div>' +
      '<div class="ls-field"><label for="rsvp-count">Jumlah Tamu</label>' +
      '<select id="rsvp-count"><option value="1">1 Orang</option><option value="2">2 Orang</option><option value="3">3 Orang</option><option value="4">4 Orang</option></select></div>' +
      '<div class="ls-field"><label>Status Kehadiran</label>' +
      '<div class="ls-radio-group">' +
      '<label class="ls-radio-pill"><input type="radio" name="rsvp-status" value="InsyaAllah Hadir" checked /> Hadir</label>' +
      '<label class="ls-radio-pill"><input type="radio" name="rsvp-status" value="Maaf Berhalangan" /> Berhalangan</label>' +
      "</div></div>" +
      '<div class="ls-field"><label for="rsvp-note">Catatan Singkat (Opsional)</label>' +
      '<textarea id="rsvp-note" rows="2" placeholder="Mohon doa atau catatan makanan..."></textarea></div>' +
      '<button type="submit" class="ls-btn-primary ls-btn-full">Kirim Konfirmasi</button>' +
      '<button type="button" id="btn-cancel-rsvp" class="ls-btn-secondary ls-btn-full">Kembali</button>' +
      "</form>";

    var showBtn = document.getElementById("btn-show-rsvp");
    var form = document.getElementById("rsvp-form");
    var ctaWrap = document.getElementById("rsvp-cta-wrap");
    var cancelBtn = document.getElementById("btn-cancel-rsvp");

    showBtn.addEventListener("click", function () {
      ctaWrap.classList.add("ls-hidden");
      form.classList.remove("ls-hidden");
    });

    cancelBtn.addEventListener("click", function () {
      form.classList.add("ls-hidden");
      ctaWrap.classList.remove("ls-hidden");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var checked = form.querySelector('input[name="rsvp-status"]:checked');
      var payload = {
        name: document.getElementById("rsvp-name").value.trim(),
        whatsapp: document.getElementById("rsvp-wa").value.trim(),
        guests: document.getElementById("rsvp-count").value,
        status: checked ? checked.value : "InsyaAllah Hadir",
        note: document.getElementById("rsvp-note").value.trim(),
        submittedAt: new Date().toISOString()
      };
      saveRsvp(payload);
      showToast("Terima kasih! Konfirmasi kehadiran Anda telah tersimpan.");
      renderRsvpModal();
    });
  }

  // --------------------------------------------------------------------------
  // Modal 4: Kado & Amplop Digital
  // --------------------------------------------------------------------------
  function renderGiftModal() {
    var accountsHtml = cfg.gifts.accounts
      .map(function (acc, idx) {
        return (
          '<div class="ls-soft-box">' +
          '<div class="ls-bank-row">' +
          '<div>' +
          '<div class="ls-bank-name">' + escapeHtml(acc.bank) + "</div>" +
          '<div class="ls-bank-num">' + escapeHtml(acc.number) + "</div>" +
          '<div class="ls-bank-holder">' + escapeHtml(acc.holder) + "</div>" +
          "</div>" +
          '<button type="button" class="ls-btn-secondary ls-btn-sm ls-copy-acc" data-acc-idx="' + idx + '">Salin</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var ship = cfg.gifts.shipping;

    els.modalBody.innerHTML =
      '<div class="ls-modal-header">' +
      '<p class="ls-eyebrow-sm">Tanda Kasih</p>' +
      '<h3 class="ls-modal-title">Amplop Digital</h3>' +
      '<p class="ls-modal-sub">' + escapeHtml(cfg.gifts.note) + "</p>" +
      "</div>" +
      '<div class="ls-tabs">' +
      '<button type="button" class="ls-tab-btn is-active" data-gtab="transfer">Transfer Digital</button>' +
      '<button type="button" class="ls-tab-btn" data-gtab="kado">Kirim Kado</button>' +
      "</div>" +
      '<div id="gpane-transfer">' +
      accountsHtml +
      '<button type="button" id="btn-toggle-qris" class="ls-btn-primary ls-btn-full">Tampilkan Kartu QRIS</button>' +
      '<div id="qris-card" class="ls-qris-box ls-hidden">' +
      buildQrisSvg() +
      '<div style="font-weight:700;margin-top:6px;">' + escapeHtml(cfg.gifts.qrisLabel) + "</div>" +
      '<div style="font-size:0.74rem;color:var(--ink-muted);">' + escapeHtml(cfg.gifts.qrisSub) + "</div>" +
      "</div>" +
      "</div>" +
      '<div id="gpane-kado" class="ls-hidden">' +
      '<div class="ls-dashed-box">' +
      '<p class="ls-eyebrow-sm" style="margin-bottom:6px;">Alamat Pengiriman Kado</p>' +
      '<div style="font-weight:700;">' + escapeHtml(ship.recipient) + "</div>" +
      '<div style="font-size:0.84rem;color:var(--ink-muted);margin:2px 0 6px;">' + escapeHtml(ship.phone) + "</div>" +
      '<p style="margin:0 0 12px;font-family:var(--font-serif);font-size:0.98rem;">' + escapeHtml(ship.address) + "</p>" +
      '<button type="button" id="btn-copy-addr" class="ls-btn-secondary">Salin Alamat Lengkap</button>' +
      "</div>" +
      "</div>";

    var gTabs = els.modalBody.querySelectorAll("[data-gtab]");
    gTabs.forEach(function (tb) {
      tb.addEventListener("click", function () {
        var t = tb.getAttribute("data-gtab");
        gTabs.forEach(function (x) { x.classList.remove("is-active"); });
        tb.classList.add("is-active");
        document.getElementById("gpane-transfer").classList.toggle("ls-hidden", t !== "transfer");
        document.getElementById("gpane-kado").classList.toggle("ls-hidden", t !== "kado");
      });
    });

    els.modalBody.querySelectorAll(".ls-copy-acc").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var acc = cfg.gifts.accounts[parseInt(btn.getAttribute("data-acc-idx"), 10)];
        copyText(acc.number.replace(/\s+/g, ""), "Nomor rekening " + acc.bank);
      });
    });

    document.getElementById("btn-toggle-qris").addEventListener("click", function () {
      var box = document.getElementById("qris-card");
      var isHidden = box.classList.toggle("ls-hidden");
      this.textContent = isHidden ? "Tampilkan Kartu QRIS" : "Sembunyikan Kartu QRIS";
    });

    document.getElementById("btn-copy-addr").addEventListener("click", function () {
      copyText(ship.recipient + " (" + ship.phone + ") - " + ship.address, "Alamat kado");
    });
  }

  function buildQrisSvg() {
    // Clean deterministic decorative QR pattern (offline safe, customizable in config)
    var cells = [];
    for (var r = 0; r < 11; r++) {
      for (var c = 0; c < 11; c++) {
        var inCorner =
          (r < 3 && c < 3) ||
          (r < 3 && c > 7) ||
          (r > 7 && c < 3);
        if (inCorner || ((r * 7 + c * 11 + r * c) % 3 === 0)) {
          cells.push('<rect x="' + (12 + c * 12) + '" y="' + (12 + r * 12) + '" width="9" height="9" rx="1.5" fill="#263231"/>');
        }
      }
    }
    return (
      '<svg width="156" height="156" viewBox="0 0 156 156" style="border:1px solid rgba(38,50,49,0.12);border-radius:10px;background:#fff;">' +
      cells.join("") +
      '<rect x="64" y="64" width="28" height="28" rx="6" fill="#fdf8f0" stroke="#4a7c6f" stroke-width="2"/>' +
      '<text x="78" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#c8644b">QR</text>' +
      "</svg>"
    );
  }

  // --------------------------------------------------------------------------
  // Modal 5: Mempelai, Penutup & Buku Ucapan
  // --------------------------------------------------------------------------
  function renderCoupleModal() {
    var wishes = getStoredWishes();
    var wishesHtml = wishes
      .map(function (w) {
        return (
          '<div class="ls-wish-item">' +
          '<div class="ls-wish-item-head">' +
          "<strong>" + escapeHtml(w.name) + "</strong>" +
          "<span>" + escapeHtml(w.city || "Tamu") + "</span>" +
          "</div>" +
          "<p>" + escapeHtml(w.message) + "</p>" +
          "</div>"
        );
      })
      .join("");

    els.modalBody.innerHTML =
      '<div class="ls-modal-header">' +
      '<p class="ls-eyebrow-sm">Terima Kasih, ' + escapeHtml(guestName) + "!</p>" +
      '<h3 class="ls-modal-title">' + escapeHtml(cfg.couple.shortName) + "</h3>" +
      '<p class="ls-modal-sub">Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu.</p>' +
      "</div>" +
      '<div class="ls-wishes-feed" id="wishes-feed">' + wishesHtml + "</div>" +
      '<div id="wish-cta-wrap">' +
      '<button type="button" id="btn-open-wish-form" class="ls-btn-primary ls-btn-full">Kirim Ucapan &amp; Doa</button>' +
      "</div>" +
      '<form id="wish-form" class="ls-form ls-hidden">' +
      '<div class="ls-field"><label for="wish-name">Nama Lengkap</label>' +
      '<input id="wish-name" type="text" required value="' + escapeHtml(guestName === cfg.defaultGuest ? "" : guestName) + '" placeholder="Nama Anda" /></div>' +
      '<div class="ls-field"><label for="wish-city">Kota / Domisili</label>' +
      '<input id="wish-city" type="text" required placeholder="Contoh: Bandung" /></div>' +
      '<div class="ls-field"><label for="wish-msg">Ucapan &amp; Doa</label>' +
      '<textarea id="wish-msg" rows="3" required placeholder="Tuliskan doa terbaik untuk kedua mempelai..."></textarea></div>' +
      '<button type="submit" class="ls-btn-primary ls-btn-full">Kirim Ucapan</button>' +
      '<button type="button" id="btn-cancel-wish" class="ls-btn-secondary ls-btn-full">Batal</button>' +
      "</form>";

    var ctaWrap = document.getElementById("wish-cta-wrap");
    var form = document.getElementById("wish-form");

    document.getElementById("btn-open-wish-form").addEventListener("click", function () {
      ctaWrap.classList.add("ls-hidden");
      form.classList.remove("ls-hidden");
    });

    document.getElementById("btn-cancel-wish").addEventListener("click", function () {
      form.classList.add("ls-hidden");
      ctaWrap.classList.remove("ls-hidden");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var newWish = {
        name: document.getElementById("wish-name").value.trim(),
        city: document.getElementById("wish-city").value.trim(),
        message: document.getElementById("wish-msg").value.trim()
      };
      if (!newWish.name || !newWish.message) return;
      saveWish(newWish);
      wishOffset = 0;
      renderFloatingWishes();
      showToast("Ucapan & doa Anda telah ditambahkan ke taman!");
      renderCoupleModal();
    });
  }
})();
