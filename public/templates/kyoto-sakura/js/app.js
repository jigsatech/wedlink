/* ============================================================================
   Lentera Senja Kyoto (Sakura Kertas) - Application Controller
   Menangani:
   - Render Cover & Panggung 390x844 dari SCENE_BLOCKS
   - Penskalaan stage responsif (desktop phone-box vs mobile fullscreen)
   - Synthesizer audio ambient pentatonik Jepang (Hirajoshi) via Web Audio API
   - Pengalih palet warna live (Senja Sakura <-> Malam Indigo)
   - Kontrol HUD referensi (Play/Pause, Scrubber, Lompat Babak, Auto/Scroll)
   - 5 Modal Interaktif Penutup (Detail Acara, RSVP, Doa & Ucapan, Galeri, Tanda Kasih)
   ============================================================================ */
(function (global) {
  "use strict";

  var SK = (global.SK = global.SK || {});

  /* ------------------------------------------------------------------------
     1. Web Audio Ambient Chime (Zero External MP3 Dependencies)
     ------------------------------------------------------------------------ */
  function AmbientMusic() {
    this.ctx = null;
    this.timer = null;
    this.isOn = false;
    this.step = 0;
    /* Tangga nada Hirajoshi (Hz): D4, E4, F4, A4, Bb4, D5, E5, A5 */
    this.notes = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25, 880.0];
    this.pattern = [0, 3, 4, 5, 3, 2, 1, 3, 5, 7, 5, 4, 3, 2, 0, 1];
  }

  AmbientMusic.prototype.start = function () {
    if (this.isOn) return;
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.isOn = true;
      var self = this;
      this.pluck();
      this.timer = global.setInterval(function () {
        if (self.isOn) self.pluck();
      }, 1350);
    } catch (err) {
      this.isOn = false;
    }
  };

  AmbientMusic.prototype.pluck = function () {
    if (!this.ctx || this.ctx.state !== "running") return;
    var now = this.ctx.currentTime;
    var freq = this.notes[this.pattern[this.step % this.pattern.length]];
    this.step++;

    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.85);
  };

  AmbientMusic.prototype.stop = function () {
    this.isOn = false;
    if (this.timer) {
      global.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.ctx.state === "running") {
      try {
        this.ctx.suspend();
      } catch (err) {}
    }
  };

  AmbientMusic.prototype.toggle = function () {
    if (this.isOn) this.stop();
    else this.start();
    return this.isOn;
  };

  /* ------------------------------------------------------------------------
     2. DOM Renderer untuk SCENE_BLOCKS -> #sk-stage-root
     ------------------------------------------------------------------------ */
  function buildBlockEl(block) {
    var el = document.createElement("div");
    el.setAttribute("data-block-id", block.id);
    el.className = "sk-block" + (block.cls ? " " + block.cls : "");
    if (block.zIndex != null) el.style.zIndex = String(block.zIndex);

    if (block.box) {
      el.style.left = block.box.left + "px";
      el.style.top = block.box.top + "px";
      el.style.width = block.box.width + "px";
      el.style.height = block.box.height + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    }

    if (block.asset && SK.ASSETS[block.asset]) {
      var wrap = document.createElement("div");
      wrap.className = "sk-layer-svg";
      wrap.innerHTML = SK.ASSETS[block.asset];
      el.appendChild(wrap);
    }

    if (block.html) {
      var htmlWrap = document.createElement("div");
      htmlWrap.innerHTML = block.html;
      while (htmlWrap.firstChild) {
        el.appendChild(htmlWrap.firstChild);
      }
    }

    if (Array.isArray(block.children)) {
      block.children.forEach(function (child) {
        el.appendChild(buildBlockEl(child));
      });
    }

    return el;
  }

  /* ------------------------------------------------------------------------
     3. Modal Builder (5 Menu Penutup Interaktif)
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderModalContent(type, state) {
    if (type === "acara") {
      return (
        '<h3 class="sk-modal__title">Detail Acara</h3>' +
        '<div class="sk-event-card">' +
          '<h4>Akad Nikah</h4>' +
          '<p>Minggu, 20 Juni 2027 • 09.00 – 10.30 WIB</p>' +
          '<p>Pendopo Utama Taman Sakura, Jl. Dago Pakar Barat No. 18, Bandung</p>' +
        '</div>' +
        '<div class="sk-event-card">' +
          '<h4>Resepsi Senja</h4>' +
          '<p>Minggu, 20 Juni 2027 • 16.00 – 19.00 WIB</p>' +
          '<p>Paviliun Lentera, Taman Sakura Resort, Bandung</p>' +
        '</div>' +
        '<a class="sk-submit-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none;" ' +
          'href="https://maps.google.com/?q=Dago+Pakar+Bandung" target="_blank" rel="noopener">Buka Google Maps</a>'
      );
    }

    if (type === "rsvp") {
      return (
        '<h3 class="sk-modal__title">Konfirmasi Kehadiran</h3>' +
        '<form id="sk-rsvp-form">' +
          '<div class="sk-field"><label for="rsvp-name">Nama Tamu</label><input id="rsvp-name" required value="' + escapeHtml(state.guestName) + '"></div>' +
          '<div class="sk-field"><label for="rsvp-status">Status Kehadiran</label>' +
            '<select id="rsvp-status"><option value="hadir">InsyaAllah Hadir</option><option value="ragu">Masih Menyesuaikan</option><option value="tidak">Berhalangan Hadir</option></select>' +
          '</div>' +
          '<div class="sk-field"><label for="rsvp-pax">Jumlah Tamu</label><input id="rsvp-pax" type="number" min="1" max="5" value="2"></div>' +
          '<button type="submit" class="sk-submit-btn">Kirim Konfirmasi</button>' +
        '</form>' +
        '<div id="sk-rsvp-msg"></div>'
      );
    }

    if (type === "ucapan") {
      var wishesHtml = state.wishes
        .map(function (w) {
          return '<div class="sk-wish-item"><b>' + escapeHtml(w.name) + '</b><p>' + escapeHtml(w.text) + "</p></div>";
        })
        .join("");

      return (
        '<h3 class="sk-modal__title">Doa &amp; Ucapan</h3>' +
        '<form id="sk-wish-form">' +
          '<div class="sk-field"><label for="wish-name">Nama Anda</label><input id="wish-name" required placeholder="Contoh: Ardi & Keluarga"></div>' +
          '<div class="sk-field"><label for="wish-text">Ucapan &amp; Doa</label><textarea id="wish-text" rows="3" required placeholder="Tuliskan doa terbaik untuk kedua mempelai..."></textarea></div>' +
          '<button type="submit" class="sk-submit-btn">Kirim Ucapan</button>' +
        '</form>' +
        '<div class="sk-wish-list" id="sk-wish-list">' + wishesHtml + "</div>"
      );
    }

    if (type === "galeri") {
      var cards = SK.ASSETS.galleryCards
        .map(function (svg, idx) {
          return '<button type="button" class="sk-gallery-card" data-gal-idx="' + idx + '" aria-label="Buka foto galeri ' + (idx + 1) + '">' + svg + "</button>";
        })
        .join("");

      return (
        '<h3 class="sk-modal__title">Galeri Momen</h3>' +
        '<div class="sk-gallery-grid">' + cards + "</div>" +
        '<div id="sk-gallery-lightbox" class="sk-lightbox" style="display:none;"></div>'
      );
    }

    if (type === "kasih") {
      return (
        '<h3 class="sk-modal__title">Tanda Kasih</h3>' +
        '<p class="sk-quote-sm" style="margin-top:0;margin-bottom:14px;">Doa restu Anda merupakan karunia terindah. Apabila ingin memberikan tanda kasih, dapat melalui rekening berikut:</p>' +
        '<div class="sk-bank-card">' +
          '<div><strong>Bank BCA</strong><br><span style="font-size:13px;">1234 5678 90 • a.n. Kenji Takahashi</span></div>' +
          '<button type="button" class="sk-copy-btn" data-copy="1234567890">Salin</button>' +
        '</div>' +
        '<div class="sk-bank-card">' +
          '<div><strong>Bank Mandiri</strong><br><span style="font-size:13px;">0987 6543 21 • a.n. Hana Wijaya</span></div>' +
          '<button type="button" class="sk-copy-btn" data-copy="0987654321">Salin</button>' +
        '</div>' +
        '<div id="sk-kasih-msg"></div>'
      );
    }

    return "";
  }

  /* ------------------------------------------------------------------------
     4. Boot & Wiring
     ------------------------------------------------------------------------ */
  function init() {
    var params = new URLSearchParams(global.location.search || "");
    var guestName = (params.get("to") || "Tamu Undangan").trim() || "Tamu Undangan";

    var state = {
      guestName: guestName,
      wishes: SK.INITIAL_WISHES.slice(),
      opened: false
    };

    var guestEl = document.getElementById("sk-guest-name");
    if (guestEl) guestEl.textContent = state.guestName;

    /* Render ilustrasi statis Cover (re-use aset Babak 1) */
    var coverBg = document.getElementById("sk-cover-art");
    if (coverBg) {
      coverBg.innerHTML =
        '<div class="dl-cover__layer">' + SK.ASSETS.skyPaper + "</div>" +
        '<div class="dl-cover__layer" style="opacity:0.65;">' + SK.ASSETS.mountFuji + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.hillsAndPagoda + "</div>" +
        '<div class="dl-cover__layer sk-napas">' + SK.ASSETS.coupleWelcome + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.toriiGate + "</div>" +
        '<div class="dl-cover__layer sk-ayun-atas">' + SK.ASSETS.lanternLeft + "</div>" +
        '<div class="dl-cover__layer sk-ayun-atas sk-ayun-b">' + SK.ASSETS.lanternRight + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.sakuraTopLeft + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.sakuraTopRight + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.sakuraBottomLeft + "</div>" +
        '<div class="dl-cover__layer">' + SK.ASSETS.sakuraBottomRight + "</div>";
    }

    /* Render Panggung 390x844 dari SCENE_BLOCKS */
    var stageRoot = document.getElementById("sk-stage-root");
    SK.SCENE_BLOCKS.forEach(function (block) {
      stageRoot.appendChild(buildBlockEl(block));
    });

    /* Penskalaan Panggung Responsif (mirip measureViewport + dl-box/dl-frame) */
    var dlBox = document.getElementById("dl-box");
    var dlFrame = document.getElementById("dl-frame");
    var coverBox = document.getElementById("dl-cover-box");

    function resizeStage() {
      var vw = global.innerWidth || 390;
      var vh = global.innerHeight || 844;
      var isDesktop = vw >= 768;

      if (isDesktop) {
        var boxH = Math.max(460, Math.min(820, vh - 44));
        var boxW = Math.round(boxH * (390 / 844));
        if (boxW > vw - 140) {
          boxW = vw - 140;
          boxH = Math.round(boxW * (844 / 390));
        }
        var sc = SK.stageScale(SK.CONFIG.stage, boxW, boxH);
        if (dlBox) {
          dlBox.style.width = boxW + "px";
          dlBox.style.height = boxH + "px";
        }
        if (dlFrame) {
          dlFrame.style.transform = "translate(-50%, -50%) scale(" + sc.toFixed(5) + ")";
        }
        if (coverBox) {
          coverBox.style.width = "390px";
          coverBox.style.height = "844px";
          coverBox.style.transform = "scale(" + sc.toFixed(5) + ")";
        }
      } else {
        var fitMob = Math.min(vw / 390, vh / 844);
        var coverMob = Math.max(vw / 390, vh / 844);
        if (dlBox) {
          dlBox.style.width = vw + "px";
          dlBox.style.height = vh + "px";
        }
        if (dlFrame) {
          dlFrame.style.transform = "translate(-50%, -50%) scale(" + fitMob.toFixed(5) + ")";
        }
        if (coverBox) {
          coverBox.style.width = vw + "px";
          coverBox.style.height = vh + "px";
          coverBox.style.transform = "none";
          if (coverBg) coverBg.style.transform = "scale(" + (coverMob / Math.max(1, fitMob)).toFixed(4) + ")";
        }
      }
    }

    global.addEventListener("resize", resizeStage);
    resizeStage();

    /* Theme Switcher (.pw) */
    var themeBtns = document.querySelectorAll(".pw__titik");
    var themeLabel = document.getElementById("sk-theme-name");

    function setTheme(key) {
      document.documentElement.setAttribute("data-theme", key);
      themeBtns.forEach(function (btn) {
        var active = btn.getAttribute("data-theme-key") === key;
        btn.classList.toggle("on", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
        if (active && themeLabel) themeLabel.textContent = btn.getAttribute("title") || key;
      });
    }

    themeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(btn.getAttribute("data-theme-key"));
      });
    });

    /* Musik & HUD */
    var music = new AmbientMusic();
    var musicBtn = document.getElementById("sk-music-btn");
    var hud = document.getElementById("sk-hud");
    var hudPlay = document.getElementById("sk-hud-play");
    var hudRange = document.getElementById("sk-hud-range");
    var hudPct = document.getElementById("sk-hud-pct");
    var hudMode = document.getElementById("sk-hud-mode");
    var chapterBtns = document.querySelectorAll("[data-chapter-pct]");

    function syncMusicUi(on) {
      if (!musicBtn) return;
      musicBtn.classList.toggle("off", !on);
      musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    }

    if (musicBtn) {
      musicBtn.addEventListener("click", function () {
        syncMusicUi(music.toggle());
      });
    }

    /* Timeline Engine */
    var contentSection = document.getElementById("dl-content");
    var engine = new SK.TimelineEngine({
      root: stageRoot,
      runwayEl: contentSection,
      config: SK.CONFIG,
      blocks: SK.SCENE_BLOCKS,
      onProgress: function (pct) {
        if (hudRange && document.activeElement !== hudRange) {
          hudRange.value = String(pct.toFixed(1));
        }
        if (hudPct) hudPct.textContent = Math.round(pct) + "%";
      },
      onPlayState: function (playing) {
        if (hudPlay) hudPlay.textContent = playing ? "Jeda" : "Putar";
      },
      onModeChange: function (mode) {
        if (hudMode) {
          hudMode.textContent = mode === "auto" ? "Mode: Auto" : "Mode: Scroll";
          hudMode.classList.toggle("is-active", mode === "manual");
        }
      }
    });

    engine.bindElements();

    /* Buka Undangan */
    var coverEl = document.getElementById("dl-cover");
    var openBtn = document.getElementById("btn-open");

    function openInvitation() {
      if (state.opened) return;
      state.opened = true;

      if (contentSection) contentSection.classList.remove("is-hidden");
      resizeStage();
      if (hud) hud.classList.remove("is-hidden");

      if (coverEl) {
        coverEl.classList.add("dl-cover--closing", "dl-cover--fadeOut");
        global.setTimeout(function () {
          coverEl.style.display = "none";
        }, 680);
      }

      music.start();
      syncMusicUi(music.isOn);
      engine.start();
    }

    if (openBtn) openBtn.addEventListener("click", openInvitation);

    /* HUD Controls */
    if (hudPlay) {
      hudPlay.addEventListener("click", function () {
        engine.togglePlay();
      });
    }

    if (hudRange) {
      hudRange.addEventListener("input", function () {
        engine.pause();
        engine.seekTo(Number(hudRange.value));
      });
    }

    if (hudMode) {
      hudMode.addEventListener("click", function () {
        engine.setMode(engine.mode === "auto" ? "manual" : "auto");
      });
    }

    chapterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = Number(btn.getAttribute("data-chapter-pct"));
        engine.glideTo(target);
      });
    });

    /* Modal Closing Actions */
    var modalBackdrop = document.getElementById("sk-modal-backdrop");
    var modalBody = document.getElementById("sk-modal-body");
    var modalClose = document.getElementById("sk-modal-close");

    function openModal(type) {
      if (!modalBackdrop || !modalBody) return;
      modalBody.innerHTML = renderModalContent(type, state);
      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");

      /* Wire form handlers inside modal */
      var rsvpForm = document.getElementById("sk-rsvp-form");
      if (rsvpForm) {
        rsvpForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var guest = document.getElementById("rsvp-name").value.trim();
          var st = document.getElementById("rsvp-status").value;
          var msg = document.getElementById("sk-rsvp-msg");
          if (msg) {
            msg.innerHTML =
              '<div class="sk-feedback">Terima kasih, ' +
              escapeHtml(guest) +
              "! Status (“" +
              escapeHtml(st) +
              "”) tersimpan.</div>";
          }
        });
      }

      var wishForm = document.getElementById("sk-wish-form");
      if (wishForm) {
        wishForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var wn = document.getElementById("wish-name").value.trim();
          var wt = document.getElementById("wish-text").value.trim();
          if (!wn || !wt) return;
          state.wishes.unshift({ name: wn, text: wt });
          var listEl = document.getElementById("sk-wish-list");
          if (listEl) {
            var item = document.createElement("div");
            item.className = "sk-wish-item";
            item.innerHTML = "<b>" + escapeHtml(wn) + "</b><p>" + escapeHtml(wt) + "</p>";
            listEl.insertBefore(item, listEl.firstChild);
          }
          wishForm.reset();
        });
      }

      var galCards = modalBody.querySelectorAll("[data-gal-idx]");
      var lightbox = document.getElementById("sk-gallery-lightbox");
      galCards.forEach(function (card) {
        card.addEventListener("click", function () {
          var idx = Number(card.getAttribute("data-gal-idx"));
          if (lightbox && SK.ASSETS.galleryCards[idx]) {
            lightbox.style.display = "block";
            lightbox.innerHTML = SK.ASSETS.galleryCards[idx];
          }
        });
      });

      var copyBtns = modalBody.querySelectorAll("[data-copy]");
      copyBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var val = btn.getAttribute("data-copy");
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(val).catch(function () {});
          }
          var km = document.getElementById("sk-kasih-msg");
          if (km) km.innerHTML = '<div class="sk-feedback">Nomor rekening ' + escapeHtml(val) + " disalin!</div>";
        });
      });
    }

    function closeModal() {
      if (!modalBackdrop) return;
      modalBackdrop.classList.remove("is-open");
      modalBackdrop.setAttribute("aria-hidden", "true");
    }

    if (stageRoot) {
      stageRoot.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("[data-modal]") : null;
        if (btn) openModal(btn.getAttribute("data-modal"));
      });
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (e) {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    /* Ekspos handle untuk debugging/inspeksi */
    SK.app = {
      engine: engine,
      openInvitation: openInvitation,
      setTheme: setTheme,
      openModal: openModal,
      closeModal: closeModal
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
