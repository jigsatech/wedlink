/* ============================================================================
   Keraton Senja Jawa (Wayang & Gebyok Kertas) - Application Controller
   ============================================================================ */
(function (global) {
  "use strict";

  var JW = (global.JW = global.JW || {});

  /* Web Audio Synthesizer: Tangga nada Gamelan Slendro Jawa */
  function SlendroAmbientMusic() {
    this.ctx = null;
    this.timer = null;
    this.isOn = false;
    this.step = 0;
    /* Slendro (Hz): Barang/Nem/Lima/Dada/Gulu/Barang atas */
    this.notes = [261.63, 300.00, 342.00, 392.00, 452.00, 523.25, 600.00, 684.00];
    this.pattern = [0, 3, 2, 1, 0, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 0];
  }

  SlendroAmbientMusic.prototype.start = function () {
    if (this.isOn) return;
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.isOn = true;
      var self = this;
      this.strike();
      this.timer = global.setInterval(function () {
        if (self.isOn) self.strike();
      }, 1450);
    } catch (err) {
      this.isOn = false;
    }
  };

  SlendroAmbientMusic.prototype.strike = function () {
    if (!this.ctx || this.ctx.state !== "running") return;
    var now = this.ctx.currentTime;
    var freq = this.notes[this.pattern[this.step % this.pattern.length]];
    this.step++;

    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 2.15);
  };

  SlendroAmbientMusic.prototype.stop = function () {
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

  SlendroAmbientMusic.prototype.toggle = function () {
    if (this.isOn) this.stop();
    else this.start();
    return this.isOn;
  };

  function buildBlockEl(block) {
    var el = document.createElement("div");
    el.setAttribute("data-block-id", block.id);
    el.className = "jw-block" + (block.cls ? " " + block.cls : "");
    if (block.zIndex != null) el.style.zIndex = String(block.zIndex);

    if (block.box) {
      el.style.left = block.box.left + "px";
      el.style.top = block.box.top + "px";
      el.style.width = block.box.width + "px";
      el.style.height = block.box.height + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    }

    if (block.asset && JW.ASSETS[block.asset]) {
      var wrap = document.createElement("div");
      wrap.className = "jw-layer-svg";
      wrap.innerHTML = JW.ASSETS[block.asset];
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
        '<h3 class="jw-modal__title">Detail Acara</h3>' +
        '<div class="jw-event-card">' +
          '<h4>Akad Nikah &amp; Upacara Panggih</h4>' +
          '<p>Sabtu, 27 November 2027 • 08.00 – 10.00 WIB</p>' +
          '<p>Masjid Gedhe Kauman, Gondomanan, Yogyakarta</p>' +
        '</div>' +
        '<div class="jw-event-card">' +
          '<h4>Resepsi Pahargyan</h4>' +
          '<p>Sabtu, 27 November 2027 • 11.00 – 14.00 WIB</p>' +
          '<p>Pendopo Ndalem Keraton, Kraton, Yogyakarta</p>' +
        '</div>' +
        '<a class="jw-submit-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none;" ' +
          'href="https://maps.google.com/?q=Keraton+Yogyakarta" target="_blank" rel="noopener">Buka Google Maps</a>'
      );
    }

    if (type === "rsvp") {
      return (
        '<h3 class="jw-modal__title">Konfirmasi Kehadiran</h3>' +
        '<form id="jw-rsvp-form">' +
          '<div class="jw-field"><label for="rsvp-name">Nama Tamu</label><input id="rsvp-name" required value="' + escapeHtml(state.guestName) + '"></div>' +
          '<div class="jw-field"><label for="rsvp-status">Status Kehadiran</label>' +
            '<select id="rsvp-status"><option value="hadir">InsyaAllah Hadir</option><option value="ragu">Masih Menyesuaikan</option><option value="tidak">Berhalangan Hadir</option></select>' +
          '</div>' +
          '<div class="jw-field"><label for="rsvp-pax">Jumlah Tamu</label><input id="rsvp-pax" type="number" min="1" max="5" value="2"></div>' +
          '<button type="submit" class="jw-submit-btn">Kirim Konfirmasi</button>' +
        '</form>' +
        '<div id="jw-rsvp-msg"></div>'
      );
    }

    if (type === "ucapan") {
      var wishesHtml = state.wishes
        .map(function (w) {
          return '<div class="jw-wish-item"><b>' + escapeHtml(w.name) + '</b><p>' + escapeHtml(w.text) + "</p></div>";
        })
        .join("");

      return (
        '<h3 class="jw-modal__title">Doa &amp; Ucapan</h3>' +
        '<form id="jw-wish-form">' +
          '<div class="jw-field"><label for="wish-name">Nama Anda</label><input id="wish-name" required placeholder="Contoh: Mas Budi & Mbak Sari"></div>' +
          '<div class="jw-field"><label for="wish-text">Ucapan &amp; Doa</label><textarea id="wish-text" rows="3" required placeholder="Tuliskan doa restu untuk kedua mempelai..."></textarea></div>' +
          '<button type="submit" class="jw-submit-btn">Kirim Ucapan</button>' +
        '</form>' +
        '<div class="jw-wish-list" id="jw-wish-list">' + wishesHtml + "</div>"
      );
    }

    if (type === "galeri") {
      var cards = JW.ASSETS.galleryCards
        .map(function (svg, idx) {
          return '<button type="button" class="jw-gallery-card" data-gal-idx="' + idx + '" aria-label="Buka foto galeri ' + (idx + 1) + '">' + svg + "</button>";
        })
        .join("");

      return (
        '<h3 class="jw-modal__title">Galeri Momen</h3>' +
        '<div class="jw-gallery-grid">' + cards + "</div>" +
        '<div id="jw-gallery-lightbox" class="jw-lightbox" style="display:none;"></div>'
      );
    }

    if (type === "kasih") {
      return (
        '<h3 class="jw-modal__title">Tanda Kasih</h3>' +
        '<p class="jw-quote-sm" style="margin-top:0;margin-bottom:14px;">Kehadiran dan doa restu Anda merupakan anugerah terindah bagi kami. Apabila berkenan mengirimkan tanda kasih:</p>' +
        '<div class="jw-bank-card">' +
          '<div><strong>Bank BCA</strong><br><span style="font-size:13px;">4455 6677 88 • a.n. Aditya Nugroho</span></div>' +
          '<button type="button" class="jw-copy-btn" data-copy="4455667788">Salin</button>' +
        '</div>' +
        '<div class="jw-bank-card">' +
          '<div><strong>Bank Mandiri</strong><br><span style="font-size:13px;">9900 1122 33 • a.n. Sekar Ayuningtyas</span></div>' +
          '<button type="button" class="jw-copy-btn" data-copy="9900112233">Salin</button>' +
        '</div>' +
        '<div id="jw-kasih-msg"></div>'
      );
    }

    return "";
  }

  function init() {
    var params = new URLSearchParams(global.location.search || "");
    var guestName = (params.get("to") || "Tamu Undangan").trim() || "Tamu Undangan";

    var state = {
      guestName: guestName,
      wishes: JW.INITIAL_WISHES.slice(),
      opened: false
    };

    var guestEl = document.getElementById("jw-guest-name");
    if (guestEl) guestEl.textContent = state.guestName;

    var coverBg = document.getElementById("jw-cover-art");
    if (coverBg) {
      coverBg.innerHTML =
        '<div class="dl-cover__layer">' + JW.ASSETS.skyJawa + "</div>" +
        '<div class="dl-cover__layer" style="opacity:0.62;">' + JW.ASSETS.prambananHorizon + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.pendopoCourtyard + "</div>" +
        '<div class="dl-cover__layer jw-napas">' + JW.ASSETS.coupleJawaWelcome + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.gebyokFrame + "</div>" +
        '<div class="dl-cover__layer jw-ayun-atas">' + JW.ASSETS.lampuRobyong + "</div>" +
        '<div class="dl-cover__layer jw-ayun-atas">' + JW.ASSETS.janurLeft + "</div>" +
        '<div class="dl-cover__layer jw-ayun-atas jw-ayun-b">' + JW.ASSETS.janurRight + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.melatiTopLeft + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.melatiTopRight + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.foliageBottomLeft + "</div>" +
        '<div class="dl-cover__layer">' + JW.ASSETS.foliageBottomRight + "</div>";
    }

    var stageRoot = document.getElementById("jw-stage-root");
    JW.SCENE_BLOCKS.forEach(function (block) {
      stageRoot.appendChild(buildBlockEl(block));
    });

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
        var sc = JW.stageScale(JW.CONFIG.stage, boxW, boxH);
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

    var themeBtns = document.querySelectorAll(".pw__titik");
    var themeLabel = document.getElementById("jw-theme-name");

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

    var music = new SlendroAmbientMusic();
    var musicBtn = document.getElementById("jw-music-btn");
    var hud = document.getElementById("jw-hud");
    var hudPlay = document.getElementById("jw-hud-play");
    var hudRange = document.getElementById("jw-hud-range");
    var hudPct = document.getElementById("jw-hud-pct");
    var hudMode = document.getElementById("jw-hud-mode");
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

    var contentSection = document.getElementById("dl-content");
    var engine = new JW.TimelineEngine({
      root: stageRoot,
      runwayEl: contentSection,
      config: JW.CONFIG,
      blocks: JW.SCENE_BLOCKS,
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
    if (hudPlay) hudPlay.addEventListener("click", function () { engine.togglePlay(); });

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
        engine.glideTo(Number(btn.getAttribute("data-chapter-pct")));
      });
    });

    var modalBackdrop = document.getElementById("jw-modal-backdrop");
    var modalBody = document.getElementById("jw-modal-body");
    var modalClose = document.getElementById("jw-modal-close");

    function openModal(type) {
      if (!modalBackdrop || !modalBody) return;
      modalBody.innerHTML = renderModalContent(type, state);
      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");

      var rsvpForm = document.getElementById("jw-rsvp-form");
      if (rsvpForm) {
        rsvpForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var guest = document.getElementById("rsvp-name").value.trim();
          var st = document.getElementById("rsvp-status").value;
          var msg = document.getElementById("jw-rsvp-msg");
          if (msg) {
            msg.innerHTML = '<div class="jw-feedback">Matur nuwun, ' + escapeHtml(guest) + "! Konfirmasi (“" + escapeHtml(st) + "”) sampun kacathet.</div>";
          }
        });
      }

      var wishForm = document.getElementById("jw-wish-form");
      if (wishForm) {
        wishForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var wn = document.getElementById("wish-name").value.trim();
          var wt = document.getElementById("wish-text").value.trim();
          if (!wn || !wt) return;
          state.wishes.unshift({ name: wn, text: wt });
          var listEl = document.getElementById("jw-wish-list");
          if (listEl) {
            var item = document.createElement("div");
            item.className = "jw-wish-item";
            item.innerHTML = "<b>" + escapeHtml(wn) + "</b><p>" + escapeHtml(wt) + "</p>";
            listEl.insertBefore(item, listEl.firstChild);
          }
          wishForm.reset();
        });
      }

      var galCards = modalBody.querySelectorAll("[data-gal-idx]");
      var lightbox = document.getElementById("jw-gallery-lightbox");
      galCards.forEach(function (card) {
        card.addEventListener("click", function () {
          var idx = Number(card.getAttribute("data-gal-idx"));
          if (lightbox && JW.ASSETS.galleryCards[idx]) {
            lightbox.style.display = "block";
            lightbox.innerHTML = JW.ASSETS.galleryCards[idx];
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
          var km = document.getElementById("jw-kasih-msg");
          if (km) km.innerHTML = '<div class="jw-feedback">Nomor rekening ' + escapeHtml(val) + " disalin!</div>";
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

    JW.app = {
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
