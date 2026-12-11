/**
 * ============================================================================
 * APP CONTROLLER — "Cherry Grove Wedding" (Minecraft Edition)
 * ============================================================================
 */
(function () {
  var cfg = window.WEDDING_CONFIG;
  var STORAGE_RSVP = "mc_cherry_rsvp_v1";
  var STORAGE_WISHES = "mc_cherry_wishes_v1";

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
    toast: document.getElementById("toast"),
    toastMsg: document.getElementById("toast-msg")
  };

  var guestName = resolveGuestName();
  var currentStop = null;
  var toastTimer = null;
  var countdownTimer = null;
  var lightboxIndex = 0;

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
    return cfg.defaultGuest || "Petualang Undangan";
  }

  function showToast(msg) {
    els.toastMsg.textContent = msg;
    els.toast.classList.remove("mc-hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.add("mc-hidden");
    }, 3400);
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
        if (Array.isArray(extra)) return extra.concat(base);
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
  // World Engine Setup
  // --------------------------------------------------------------------------
  els.coverCouple.textContent = cfg.couple.shortName;
  els.coverDate.textContent = cfg.couple.dateDisplay;
  els.coverGuest.textContent = guestName;
  els.hudCouple.textContent = cfg.couple.shortName;
  els.hudDate.textContent = cfg.couple.dateDisplay;

  var world = new window.MinecraftWorldEngine(document.getElementById("world-canvas"), {
    isOverlayOpen: function () {
      return (
        !els.modalOverlay.classList.contains("mc-hidden") ||
        !els.charModal.classList.contains("mc-hidden") ||
        !els.lightbox.classList.contains("mc-hidden")
      );
    },
    onStopChange: function (stop) {
      currentStop = stop;
      if (stop) {
        els.actionPillText.textContent = stop.action;
        els.actionPill.classList.remove("mc-hidden");
      } else {
        els.actionPill.classList.add("mc-hidden");
      }
      updateHotbarActive(stop ? stop.id : null);
    },
    onCoupleZoneChange: function (inZone) {
      if (inZone) {
        renderFloatingWishes();
        els.floatingWishes.classList.remove("mc-hidden");
      } else {
        els.floatingWishes.classList.add("mc-hidden");
      }
    },
    onTimeChange: function (phase) {
      els.timeLabel.textContent = phase.label;
      els.timeOrb.className = "mc-time-cube mc-orb-" + phase.id;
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
        els.preloader.classList.add("mc-hidden");
      }, 450);
    }, 280);
  });

  // --------------------------------------------------------------------------
  // Cover, Skin Picker, Audio & Hotbar Controls
  // --------------------------------------------------------------------------
  window.WeddingAudio.onChange = function (playing) {
    if (playing) {
      els.musicEq.classList.remove("mc-eq-off");
      els.musicLabel.textContent = "Musik";
    } else {
      els.musicEq.classList.add("mc-eq-off");
      els.musicLabel.textContent = "Hening";
    }
  };

  els.btnStart.addEventListener("click", function () {
    els.coverScreen.classList.add("mc-hidden");
    els.charModal.classList.remove("mc-hidden");
    window.WeddingAudio.start();
  });

  document.querySelectorAll(".mc-char-slot").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var charType = btn.getAttribute("data-char");
      world.setCharacter(charType);
      els.charModal.classList.add("mc-hidden");
      els.hud.classList.remove("mc-hidden");
      if (world.mode === "cover") {
        world.enterWorld();
        showToast("Memasuki Cherry Grove! Selamat datang, " + guestName + ".");
      } else {
        showToast("Skin diganti ke " + (charType === "woman" ? "Tamu Wanita" : "Tamu Pria"));
      }
    });
  });

  els.btnSwitchChar.addEventListener("click", function () {
    els.charModal.classList.remove("mc-hidden");
  });

  els.btnTime.addEventListener("click", function () {
    var phase = world.cycleTimePhase();
    showToast("Waktu dunia diubah ke: " + phase.label);
  });

  els.btnMusic.addEventListener("click", function () {
    var nowPlaying = window.WeddingAudio.toggle();
    showToast(nowPlaying ? "Musik piano ambient diputar" : "Musik latar dijeda");
  });

  var hotbarStops = ["greeting", "story", "rsvp", "gift", "couple"];
  els.minimap.querySelectorAll(".mc-hotbar-slot").forEach(function (node) {
    node.addEventListener("click", function () {
      world.walkToStop(node.getAttribute("data-stop"));
    });
  });

  // Keyboard 1-5 hotbar shortcuts
  window.addEventListener("keydown", function (e) {
    if (world.mode !== "explore") return;
    if (
      !els.modalOverlay.classList.contains("mc-hidden") ||
      !els.charModal.classList.contains("mc-hidden") ||
      !els.lightbox.classList.contains("mc-hidden")
    ) {
      return;
    }
    var idx = parseInt(e.key, 10) - 1;
    if (idx >= 0 && idx < hotbarStops.length) {
      world.walkToStop(hotbarStops[idx]);
    }
  });

  function updateHotbarActive(stopId) {
    els.minimap.querySelectorAll(".mc-hotbar-slot").forEach(function (node) {
      node.classList.toggle("is-active", node.getAttribute("data-stop") === stopId);
    });
  }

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
    if (currentStop) triggerLandmark(currentStop.id);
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
          '<div class="mc-wish-bubble">' +
          '<div class="mc-wish-bubble-head">' +
          '<span class="mc-wish-bubble-author">' + escapeHtml(w.name) + "</span>" +
          '<span class="mc-wish-bubble-city">' + escapeHtml(w.city || "Tamu") + "</span>" +
          "</div>" +
          "<p>“" + escapeHtml(w.message) + "”</p>" +
          "</div>"
        );
      })
      .join("");
  }

  setInterval(function () {
    if (!els.floatingWishes.classList.contains("mc-hidden")) {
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
      showToast("Rubah Cherry Grove melompat senang! Mempelai menunggumu di Gazebo.");
      return;
    }
    openModal(stopId);
  }

  function closeModal() {
    els.modalOverlay.classList.add("mc-hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
    var prevAvatar = els.modalShell.querySelector(".mc-modal-avatar");
    if (prevAvatar) prevAvatar.remove();
    els.modalShell.classList.remove("has-avatar");
  }

  els.modalClose.addEventListener("click", closeModal);
  els.modalOverlay.addEventListener("click", function (e) {
    if (e.target === els.modalOverlay) closeModal();
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!els.lightbox.classList.contains("mc-hidden")) closeLightbox();
      else if (!els.modalOverlay.classList.contains("mc-hidden")) closeModal();
    }
  });

  function setModalAvatar(src) {
    var prev = els.modalShell.querySelector(".mc-modal-avatar");
    if (prev) prev.remove();
    if (!src) {
      els.modalShell.classList.remove("has-avatar");
      return;
    }
    els.modalShell.classList.add("has-avatar");
    var img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "mc-modal-avatar";
    els.modalShell.insertBefore(img, els.modalClose);
  }

  function openModal(stopId) {
    setModalAvatar(null);
    if (stopId === "greeting") renderGreetingModal();
    else if (stopId === "story") renderStoryModal();
    else if (stopId === "rsvp") {
      setModalAvatar("assets/avatar-usher.png");
      renderRsvpModal();
    } else if (stopId === "gift") renderGiftModal();
    else if (stopId === "couple") {
      setModalAvatar("assets/avatar-couple.png");
      renderCoupleModal();
    }
    els.modalOverlay.classList.remove("mc-hidden");
    els.modalBody.scrollTop = 0;
  }

  // --------------------------------------------------------------------------
  // Modal 1: Sambutan & Hitung Mundur
  // --------------------------------------------------------------------------
  function renderGreetingModal() {
    els.modalBody.innerHTML =
      '<div class="mc-soft-box" style="text-align:center;">' +
      '<span class="mc-eyebrow-sm" style="display:block;margin-bottom:4px;">Kepada Yth. Bapak/Ibu/Saudara/i</span>' +
      '<div style="font-size:1.12rem;font-weight:700;">' + escapeHtml(guestName) + "</div>" +
      "</div>" +
      '<div class="mc-modal-header" style="margin-bottom:8px;">' +
      '<p class="mc-eyebrow-sm">Menuju Hari Bahagia</p>' +
      '<h3 class="mc-modal-title">' + escapeHtml(cfg.couple.shortName) + "</h3>" +
      '<p class="mc-modal-sub">' + escapeHtml(cfg.couple.dateFull) + "</p>" +
      "</div>" +
      '<div class="mc-countdown">' +
      '<div class="mc-cd-cell"><span class="mc-cd-num" id="cd-d">00</span><span class="mc-cd-lbl">Hari</span></div>' +
      '<div class="mc-cd-cell"><span class="mc-cd-num" id="cd-h">00</span><span class="mc-cd-lbl">Jam</span></div>' +
      '<div class="mc-cd-cell"><span class="mc-cd-num" id="cd-m">00</span><span class="mc-cd-lbl">Menit</span></div>' +
      '<div class="mc-cd-cell"><span class="mc-cd-num" id="cd-s">00</span><span class="mc-cd-lbl">Detik</span></div>' +
      "</div>" +
      '<div class="mc-soft-box">' +
      '<p class="mc-quote-arabic">' + escapeHtml(cfg.quote.arabic) + "</p>" +
      '<p class="mc-quote-text">' + escapeHtml(cfg.quote.translation) + "</p>" +
      '<p class="mc-quote-src">— ' + escapeHtml(cfg.quote.source) + " —</p>" +
      "</div>" +
      '<button type="button" id="btn-greeting-ok" class="mc-btn mc-btn-emerald mc-btn-full">Lanjutkan Petualangan</button>';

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
  // Modal 2: Profil, Kisah Cinta & Galeri
  // --------------------------------------------------------------------------
  function renderStoryModal() {
    var bride = cfg.couple.bride;
    var groom = cfg.couple.groom;

    var profilesHtml =
      '<div class="mc-soft-box mc-couple-profile">' +
      '<p class="mc-eyebrow-sm">Mempelai Wanita</p>' +
      '<h4 class="mc-profile-name">' + escapeHtml(bride.name) + "</h4>" +
      '<p class="mc-profile-parents">' + escapeHtml(bride.parents) + "</p>" +
      '<p class="mc-profile-bio">' + escapeHtml(bride.bio) + "</p>" +
      '<span class="mc-ig-chip">' + escapeHtml(bride.instagram) + "</span>" +
      "</div>" +
      '<div style="text-align:center;font-family:var(--font-pixel);font-size:1.1rem;color:#b44b38;margin:-2px 0 10px;">&amp;</div>' +
      '<div class="mc-soft-box mc-couple-profile">' +
      '<p class="mc-eyebrow-sm">Mempelai Pria</p>' +
      '<h4 class="mc-profile-name">' + escapeHtml(groom.name) + "</h4>" +
      '<p class="mc-profile-parents">' + escapeHtml(groom.parents) + "</p>" +
      '<p class="mc-profile-bio">' + escapeHtml(groom.bio) + "</p>" +
      '<span class="mc-ig-chip">' + escapeHtml(groom.instagram) + "</span>" +
      "</div>";

    var storyHtml =
      '<div class="mc-story-list">' +
      cfg.story
        .map(function (item) {
          return (
            '<article class="mc-story-card">' +
            '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" />' +
            '<div class="mc-story-caption">' +
            '<span class="mc-story-chapter">' + escapeHtml(item.chapter) + "</span>" +
            "<h4>" + escapeHtml(item.title) + "</h4>" +
            "<p>" + escapeHtml(item.text) + "</p>" +
            "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>";

    var galleryHtml =
      '<p class="mc-muted-center" style="margin-bottom:10px;">Ketuk lukisan untuk melihat dalam ukuran penuh.</p>' +
      '<div class="mc-gallery-grid">' +
      cfg.gallery
        .map(function (g, idx) {
          return (
            '<button type="button" class="mc-gallery-item" data-gal-idx="' + idx + '">' +
            '<img src="' + escapeHtml(g.image) + '" alt="' + escapeHtml(g.caption) + '" />' +
            "</button>"
          );
        })
        .join("") +
      "</div>";

    els.modalBody.innerHTML =
      '<div class="mc-modal-header">' +
      '<p class="mc-eyebrow-sm">Item Frame Cerita</p>' +
      '<h3 class="mc-modal-title">Profil &amp; Kisah</h3>' +
      "</div>" +
      '<div class="mc-tabs" role="tablist">' +
      '<button type="button" class="mc-tab-btn is-active" data-tab="profil">Mempelai</button>' +
      '<button type="button" class="mc-tab-btn" data-tab="kisah">Kisah Cinta</button>' +
      '<button type="button" class="mc-tab-btn" data-tab="galeri">Galeri</button>' +
      "</div>" +
      '<div id="pane-profil">' + profilesHtml + "</div>" +
      '<div id="pane-kisah" class="mc-hidden">' + storyHtml + "</div>" +
      '<div id="pane-galeri" class="mc-hidden">' + galleryHtml + "</div>";

    var tabBtns = els.modalBody.querySelectorAll(".mc-tab-btn");
    tabBtns.forEach(function (tb) {
      tb.addEventListener("click", function () {
        var t = tb.getAttribute("data-tab");
        tabBtns.forEach(function (x) { x.classList.remove("is-active"); });
        tb.classList.add("is-active");
        document.getElementById("pane-profil").classList.toggle("mc-hidden", t !== "profil");
        document.getElementById("pane-kisah").classList.toggle("mc-hidden", t !== "kisah");
        document.getElementById("pane-galeri").classList.toggle("mc-hidden", t !== "galeri");
        els.modalBody.scrollTop = 0;
      });
    });

    els.modalBody.querySelectorAll(".mc-gallery-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(parseInt(btn.getAttribute("data-gal-idx"), 10) || 0);
      });
    });
  }

  function openLightbox(idx) {
    lightboxIndex = (idx + cfg.gallery.length) % cfg.gallery.length;
    var item = cfg.gallery[lightboxIndex];
    els.lbImg.src = item.image;
    els.lbImg.alt = item.caption;
    els.lbCaption.textContent = item.caption;
    els.lightbox.classList.remove("mc-hidden");
  }

  function closeLightbox() {
    els.lightbox.classList.add("mc-hidden");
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
          '<div class="mc-soft-box" style="text-align:center;">' +
          '<h4 class="mc-event-title">' + escapeHtml(ev.title) + "</h4>" +
          '<p class="mc-event-meta">' + escapeHtml(ev.date) + "</p>" +
          '<p class="mc-event-meta"><strong>' + escapeHtml(ev.time) + "</strong></p>" +
          '<p class="mc-event-addr">' + escapeHtml(ev.place) + "<br/>" + escapeHtml(ev.address) + "</p>" +
          "</div>"
        );
      })
      .join("");

    var savedBanner = saved
      ? '<div class="mc-soft-box" style="border-color:var(--mc-emerald);background:#dff0d8;">' +
        '<strong style="font-family:var(--font-pixel);font-size:0.74rem;color:var(--mc-emerald);">RSVP Tersimpan</strong>' +
        '<p style="margin:4px 0 0;font-size:0.82rem;">' + escapeHtml(saved.name) + " · " + escapeHtml(saved.status) + " (" + escapeHtml(saved.guests) + " tamu)</p>" +
        "</div>"
      : "";

    els.modalBody.innerHTML =
      '<div class="mc-modal-header">' +
      '<p class="mc-eyebrow-sm">Halo, ' + escapeHtml(guestName) + "!</p>" +
      '<h3 class="mc-modal-title">Jadwal &amp; Lokasi</h3>' +
      '<p class="mc-modal-sub">Kami menantikan kehadiranmu di Cherry Grove Wedding.</p>' +
      "</div>" +
      eventsHtml +
      '<div class="mc-dashed-box">' +
      '<strong style="font-family:var(--font-pixel);font-size:0.84rem;">' + escapeHtml(cfg.venue.name) + "</strong>" +
      '<p class="mc-event-addr" style="margin-top:4px;">' + escapeHtml(cfg.venue.address) + "</p>" +
      '<div class="mc-btn-row">' +
      '<a href="' + escapeHtml(cfg.venue.mapsUrl) + '" target="_blank" rel="noopener" class="mc-btn mc-btn-stone mc-btn-sm">Buka Maps</a>' +
      '<a href="' + escapeHtml(buildGoogleCalendarUrl()) + '" target="_blank" rel="noopener" class="mc-btn mc-btn-stone mc-btn-sm">Simpan Kalender</a>' +
      "</div>" +
      "</div>" +
      savedBanner +
      '<div id="rsvp-cta-wrap" class="mc-btn-row">' +
      '<button type="button" id="btn-show-rsvp" class="mc-btn mc-btn-emerald mc-btn-full">Konfirmasi Kehadiran</button>' +
      "</div>" +
      '<form id="rsvp-form" class="mc-form mc-hidden">' +
      '<div class="mc-field"><label for="rsvp-name">Nama Lengkap</label>' +
      '<input id="rsvp-name" type="text" required value="' + escapeHtml(saved ? saved.name : (guestName === cfg.defaultGuest ? "" : guestName)) + '" placeholder="Contoh: Budi Santoso" /></div>' +
      '<div class="mc-field"><label for="rsvp-wa">Nomor WhatsApp</label>' +
      '<input id="rsvp-wa" type="tel" required value="' + escapeHtml(saved ? saved.whatsapp : "") + '" placeholder="0812xxxxxxxx" /></div>' +
      '<div class="mc-field"><label for="rsvp-count">Jumlah Tamu</label>' +
      '<select id="rsvp-count"><option value="1">1 Orang</option><option value="2">2 Orang</option><option value="3">3 Orang</option><option value="4">4 Orang</option></select></div>' +
      '<div class="mc-field"><label>Status Kehadiran</label>' +
      '<div class="mc-radio-group">' +
      '<label class="mc-radio-pill"><input type="radio" name="rsvp-status" value="InsyaAllah Hadir" checked /> Hadir</label>' +
      '<label class="mc-radio-pill"><input type="radio" name="rsvp-status" value="Maaf Berhalangan" /> Berhalangan</label>' +
      "</div></div>" +
      '<div class="mc-field"><label for="rsvp-note">Catatan (Opsional)</label>' +
      '<textarea id="rsvp-note" rows="2" placeholder="Mohon doa atau catatan makanan..."></textarea></div>' +
      '<button type="submit" class="mc-btn mc-btn-emerald mc-btn-full">Kirim Konfirmasi</button>' +
      '<button type="button" id="btn-cancel-rsvp" class="mc-btn mc-btn-stone mc-btn-full">Kembali</button>' +
      "</form>";

    var showBtn = document.getElementById("btn-show-rsvp");
    var form = document.getElementById("rsvp-form");
    var ctaWrap = document.getElementById("rsvp-cta-wrap");
    var cancelBtn = document.getElementById("btn-cancel-rsvp");

    showBtn.addEventListener("click", function () {
      ctaWrap.classList.add("mc-hidden");
      form.classList.remove("mc-hidden");
    });

    cancelBtn.addEventListener("click", function () {
      form.classList.add("mc-hidden");
      ctaWrap.classList.remove("mc-hidden");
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
      showToast("Konfirmasi RSVP tersimpan!");
      renderRsvpModal();
    });
  }

  // --------------------------------------------------------------------------
  // Modal 4: Peti Kado & Amplop Digital
  // --------------------------------------------------------------------------
  function renderGiftModal() {
    var accountsHtml = cfg.gifts.accounts
      .map(function (acc, idx) {
        return (
          '<div class="mc-soft-box">' +
          '<div class="mc-bank-row">' +
          '<div>' +
          '<div class="mc-bank-name">' + escapeHtml(acc.bank) + "</div>" +
          '<div class="mc-bank-num">' + escapeHtml(acc.number) + "</div>" +
          '<div class="mc-bank-holder">' + escapeHtml(acc.holder) + "</div>" +
          "</div>" +
          '<button type="button" class="mc-btn mc-btn-stone mc-btn-sm mc-copy-acc" data-acc-idx="' + idx + '">Salin</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var ship = cfg.gifts.shipping;

    els.modalBody.innerHTML =
      '<div class="mc-modal-header">' +
      '<p class="mc-eyebrow-sm">Double Chest</p>' +
      '<h3 class="mc-modal-title">Kado &amp; Amplop</h3>' +
      '<p class="mc-modal-sub">' + escapeHtml(cfg.gifts.note) + "</p>" +
      "</div>" +
      '<div class="mc-tabs">' +
      '<button type="button" class="mc-tab-btn is-active" data-gtab="transfer">Transfer Digital</button>' +
      '<button type="button" class="mc-tab-btn" data-gtab="kado">Kirim Kado</button>' +
      "</div>" +
      '<div id="gpane-transfer">' +
      accountsHtml +
      '<button type="button" id="btn-toggle-qris" class="mc-btn mc-btn-emerald mc-btn-full">Tampilkan Kartu QRIS</button>' +
      '<div id="qris-card" class="mc-qris-box mc-hidden">' +
      buildPixelQrisSvg() +
      '<div style="font-weight:700;margin-top:6px;">' + escapeHtml(cfg.gifts.qrisLabel) + "</div>" +
      '<div style="font-size:0.74rem;color:var(--mc-muted);">' + escapeHtml(cfg.gifts.qrisSub) + "</div>" +
      "</div>" +
      "</div>" +
      '<div id="gpane-kado" class="mc-hidden">' +
      '<div class="mc-dashed-box">' +
      '<p class="mc-eyebrow-sm" style="margin-bottom:6px;">Alamat Shulker Box</p>' +
      '<div style="font-weight:700;">' + escapeHtml(ship.recipient) + "</div>" +
      '<div style="font-size:0.84rem;color:var(--mc-muted);margin:2px 0 6px;">' + escapeHtml(ship.phone) + "</div>" +
      '<p style="margin:0 0 12px;font-size:0.88rem;">' + escapeHtml(ship.address) + "</p>" +
      '<button type="button" id="btn-copy-addr" class="mc-btn mc-btn-stone mc-btn-sm">Salin Alamat Lengkap</button>' +
      "</div>" +
      "</div>";

    var gTabs = els.modalBody.querySelectorAll("[data-gtab]");
    gTabs.forEach(function (tb) {
      tb.addEventListener("click", function () {
        var t = tb.getAttribute("data-gtab");
        gTabs.forEach(function (x) { x.classList.remove("is-active"); });
        tb.classList.add("is-active");
        document.getElementById("gpane-transfer").classList.toggle("mc-hidden", t !== "transfer");
        document.getElementById("gpane-kado").classList.toggle("mc-hidden", t !== "kado");
      });
    });

    els.modalBody.querySelectorAll(".mc-copy-acc").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var acc = cfg.gifts.accounts[parseInt(btn.getAttribute("data-acc-idx"), 10)];
        copyText(acc.number.replace(/\s+/g, ""), "Nomor rekening " + acc.bank);
      });
    });

    document.getElementById("btn-toggle-qris").addEventListener("click", function () {
      var box = document.getElementById("qris-card");
      var isHidden = box.classList.toggle("mc-hidden");
      this.textContent = isHidden ? "Tampilkan Kartu QRIS" : "Sembunyikan Kartu QRIS";
    });

    document.getElementById("btn-copy-addr").addEventListener("click", function () {
      copyText(ship.recipient + " (" + ship.phone + ") - " + ship.address, "Alamat kado");
    });
  }

  function buildPixelQrisSvg() {
    var cells = [];
    for (var r = 0; r < 11; r++) {
      for (var c = 0; c < 11; c++) {
        var inCorner = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
        if (inCorner || ((r * 7 + c * 11 + r * c) % 3 === 0)) {
          cells.push('<rect x="' + (12 + c * 12) + '" y="' + (12 + r * 12) + '" width="10" height="10" fill="#23232a"/>');
        }
      }
    }
    return (
      '<svg width="156" height="156" viewBox="0 0 156 156" style="border:2px solid #23232a;background:#fff;">' +
      cells.join("") +
      '<rect x="64" y="64" width="28" height="28" fill="#54ecee" stroke="#23232a" stroke-width="2"/>' +
      '<text x="78" y="82" text-anchor="middle" font-size="10" font-weight="700" fill="#23232a">QR</text>' +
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
          '<div class="mc-wish-item">' +
          '<div class="mc-wish-item-head">' +
          "<strong>" + escapeHtml(w.name) + "</strong>" +
          "<span>" + escapeHtml(w.city || "Tamu") + "</span>" +
          "</div>" +
          "<p>" + escapeHtml(w.message) + "</p>" +
          "</div>"
        );
      })
      .join("");

    els.modalBody.innerHTML =
      '<div class="mc-modal-header">' +
      '<p class="mc-eyebrow-sm">Terima Kasih, ' + escapeHtml(guestName) + "!</p>" +
      '<h3 class="mc-modal-title">' + escapeHtml(cfg.couple.shortName) + "</h3>" +
      '<p class="mc-modal-sub">Merupakan suatu kehormatan apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu di Gazebo Cherry Grove.</p>' +
      "</div>" +
      '<div class="mc-wishes-feed" id="wishes-feed">' + wishesHtml + "</div>" +
      '<div id="wish-cta-wrap">' +
      '<button type="button" id="btn-open-wish-form" class="mc-btn mc-btn-emerald mc-btn-full">Kirim Ucapan &amp; Doa</button>' +
      "</div>" +
      '<form id="wish-form" class="mc-form mc-hidden">' +
      '<div class="mc-field"><label for="wish-name">Nama Lengkap</label>' +
      '<input id="wish-name" type="text" required value="' + escapeHtml(guestName === cfg.defaultGuest ? "" : guestName) + '" placeholder="Nama Anda" /></div>' +
      '<div class="mc-field"><label for="wish-city">Kota / Biome</label>' +
      '<input id="wish-city" type="text" required placeholder="Contoh: Bandung" /></div>' +
      '<div class="mc-field"><label for="wish-msg">Ucapan &amp; Doa</label>' +
      '<textarea id="wish-msg" rows="3" required placeholder="Tuliskan doa terbaik untuk kedua mempelai..."></textarea></div>' +
      '<button type="submit" class="mc-btn mc-btn-emerald mc-btn-full">Kirim Ucapan</button>' +
      '<button type="button" id="btn-cancel-wish" class="mc-btn mc-btn-stone mc-btn-full">Batal</button>' +
      "</form>";

    var ctaWrap = document.getElementById("wish-cta-wrap");
    var form = document.getElementById("wish-form");

    document.getElementById("btn-open-wish-form").addEventListener("click", function () {
      ctaWrap.classList.add("mc-hidden");
      form.classList.remove("mc-hidden");
    });

    document.getElementById("btn-cancel-wish").addEventListener("click", function () {
      form.classList.add("mc-hidden");
      ctaWrap.classList.remove("mc-hidden");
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
      showToast("Ucapan Anda berhasil ditambahkan ke dunia!");
      renderCoupleModal();
    });
  }
})();
