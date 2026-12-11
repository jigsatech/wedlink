/* ============================================================================
   Rumah Bapang Betawi (Ondel-Ondel Kertas) - Application Controller
   ============================================================================ */
(function (global) {
  "use strict";

  var BT = (global.BT = global.BT || {});

  /* Web Audio Synthesizer: Tangga nada pentatonik Gambang Kromong Betawi */
  function GambangAmbientMusic() {
    this.ctx = null;
    this.timer = null;
    this.isOn = false;
    this.step = 0;
    /* Pentatonik Slendro/Gambang Kromong (Hz): C4, D4, E4, G4, A4, C5, D5, E5 */
    this.notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    this.pattern = [0, 2, 3, 4, 5, 4, 3, 2, 0, 3, 4, 6, 5, 4, 2, 1];
  }

  GambangAmbientMusic.prototype.start = function () {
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
      }, 1180);
    } catch (err) {
      this.isOn = false;
    }
  };

  GambangAmbientMusic.prototype.strike = function () {
    if (!this.ctx || this.ctx.state !== "running") return;
    var now = this.ctx.currentTime;
    var freq = this.notes[this.pattern[this.step % this.pattern.length]];
    this.step++;

    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.65);
  };

  GambangAmbientMusic.prototype.stop = function () {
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

  GambangAmbientMusic.prototype.toggle = function () {
    if (this.isOn) this.stop();
    else this.start();
    return this.isOn;
  };

  function buildBlockEl(block) {
    var el = document.createElement("div");
    el.setAttribute("data-block-id", block.id);
    el.className = "bt-block" + (block.cls ? " " + block.cls : "");
    if (block.zIndex != null) el.style.zIndex = String(block.zIndex);

    if (block.box) {
      el.style.left = block.box.left + "px";
      el.style.top = block.box.top + "px";
      el.style.width = block.box.width + "px";
      el.style.height = block.box.height + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    }

    if (block.asset && BT.ASSETS[block.asset]) {
      var wrap = document.createElement("div");
      wrap.className = "bt-layer-svg";
      wrap.innerHTML = BT.ASSETS[block.asset];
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
        '<h3 class="bt-modal__title">Detail Acara</h3>' +
        '<div class="bt-event-card">' +
          '<h4>Akad Nikah</h4>' +
          '<p>Minggu, 14 November 2027 • 08.30 – 10.00 WIB</p>' +
          '<p>Masjid Agung Setu Babakan, Jagakarsa, Jakarta Selatan</p>' +
        '</div>' +
        '<div class="bt-event-card">' +
          '<h4>Palang Pintu &amp; Resepsi</h4>' +
          '<p>Minggu, 14 November 2027 • 11.00 – 15.00 WIB</p>' +
          '<p>Pendopo Perkampungan Budaya Betawi Setu Babakan, Jakarta Selatan</p>' +
        '</div>' +
        '<a class="bt-submit-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none;" ' +
          'href="https://maps.google.com/?q=Setu+Babakan+Jakarta+Selatan" target="_blank" rel="noopener">Buka Google Maps</a>'
      );
    }

    if (type === "rsvp") {
      return (
        '<h3 class="bt-modal__title">Konfirmasi Kehadiran</h3>' +
        '<form id="bt-rsvp-form">' +
          '<div class="bt-field"><label for="rsvp-name">Nama Tamu</label><input id="rsvp-name" required value="' + escapeHtml(state.guestName) + '"></div>' +
          '<div class="bt-field"><label for="rsvp-status">Status Kehadiran</label>' +
            '<select id="rsvp-status"><option value="hadir">InsyaAllah Hadir</option><option value="ragu">Masih Menyesuaikan</option><option value="tidak">Berhalangan Hadir</option></select>' +
          '</div>' +
          '<div class="bt-field"><label for="rsvp-pax">Jumlah Tamu</label><input id="rsvp-pax" type="number" min="1" max="5" value="2"></div>' +
          '<button type="submit" class="bt-submit-btn">Kirim Konfirmasi</button>' +
        '</form>' +
        '<div id="bt-rsvp-msg"></div>'
      );
    }

    if (type === "ucapan") {
      var wishesHtml = state.wishes
        .map(function (w) {
          return '<div class="bt-wish-item"><b>' + escapeHtml(w.name) + '</b><p>' + escapeHtml(w.text) + "</p></div>";
        })
        .join("");

      return (
        '<h3 class="bt-modal__title">Doa &amp; Ucapan</h3>' +
        '<form id="bt-wish-form">' +
          '<div class="bt-field"><label for="wish-name">Nama Anda</label><input id="wish-name" required placeholder="Contoh: Bang Jali & Mpok Nuri"></div>' +
          '<div class="bt-field"><label for="wish-text">Ucapan &amp; Doa</label><textarea id="wish-text" rows="3" required placeholder="Tuliskan doa restu untuk kedua mempelai..."></textarea></div>' +
          '<button type="submit" class="bt-submit-btn">Kirim Ucapan</button>' +
        '</form>' +
        '<div class="bt-wish-list" id="bt-wish-list">' + wishesHtml + "</div>"
      );
    }

    if (type === "galeri") {
      var cards = BT.ASSETS.galleryCards
        .map(function (svg, idx) {
          return '<button type="button" class="bt-gallery-card" data-gal-idx="' + idx + '" aria-label="Buka foto galeri ' + (idx + 1) + '">' + svg + "</button>";
        })
        .join("");

      return (
        '<h3 class="bt-modal__title">Galeri Momen</h3>' +
        '<div class="bt-gallery-grid">' + cards + "</div>" +
        '<div id="bt-gallery-lightbox" class="bt-lightbox" style="display:none;"></div>'
      );
    }

    if (type === "kasih") {
      return (
        '<h3 class="bt-modal__title">Tanda Kasih</h3>' +
        '<p class="bt-quote-sm" style="margin-top:0;margin-bottom:14px;">Kehadiran dan doa restu Anda merupakan anugerah terindah. Apabila berkenan mengirimkan tanda kasih:</p>' +
        '<div class="bt-bank-card">' +
          '<div><strong>Bank DKI / BCA</strong><br><span style="font-size:13px;">3344 5566 77 • a.n. Muhammad Dimas Pratama</span></div>' +
          '<button type="button" class="bt-copy-btn" data-copy="3344556677">Salin</button>' +
        '</div>' +
        '<div class="bt-bank-card">' +
          '<div><strong>Bank Mandiri</strong><br><span style="font-size:13px;">8899 0011 22 • a.n. Siti Lestari Putri</span></div>' +
          '<button type="button" class="bt-copy-btn" data-copy="8899001122">Salin</button>' +
        '</div>' +
        '<div id="bt-kasih-msg"></div>'
      );
    }

    return "";
  }

  function init() {
    var params = new URLSearchParams(global.location.search || "");
    var guestName = (params.get("to") || "Tamu Undangan").trim() || "Tamu Undangan";

    var state = {
      guestName: guestName,
      wishes: BT.INITIAL_WISHES.slice(),
      opened: false
    };

    var guestEl = document.getElementById("bt-guest-name");
    if (guestEl) guestEl.textContent = state.guestName;

    var coverBg = document.getElementById("bt-cover-art");
    if (coverBg) {
      coverBg.innerHTML =
        '<div class="dl-cover__layer">' + BT.ASSETS.skyBetawi + "</div>" +
        '<div class="dl-cover__layer" style="opacity:0.62;">' + BT.ASSETS.cityHorizon + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.rumahBapang + "</div>" +
        '<div class="dl-cover__layer bt-napas">' + BT.ASSETS.coupleBetawiWelcome + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.gigiBalangFrame + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.ondelLeft + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.ondelRight + "</div>" +
        '<div class="dl-cover__layer bt-ayun-atas">' + BT.ASSETS.kembangKelapaLeft + "</div>" +
        '<div class="dl-cover__layer bt-ayun-atas bt-ayun-b">' + BT.ASSETS.kembangKelapaRight + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.melatiTopLeft + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.melatiTopRight + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.foliageBottomLeft + "</div>" +
        '<div class="dl-cover__layer">' + BT.ASSETS.foliageBottomRight + "</div>";
    }

    var stageRoot = document.getElementById("bt-stage-root");
    BT.SCENE_BLOCKS.forEach(function (block) {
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
        var sc = BT.stageScale(BT.CONFIG.stage, boxW, boxH);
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
    var themeLabel = document.getElementById("bt-theme-name");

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

    var music = new GambangAmbientMusic();
    var musicBtn = document.getElementById("bt-music-btn");
    var hud = document.getElementById("bt-hud");
    var hudPlay = document.getElementById("bt-hud-play");
    var hudRange = document.getElementById("bt-hud-range");
    var hudPct = document.getElementById("bt-hud-pct");
    var hudMode = document.getElementById("bt-hud-mode");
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
    var engine = new BT.TimelineEngine({
      root: stageRoot,
      runwayEl: contentSection,
      config: BT.CONFIG,
      blocks: BT.SCENE_BLOCKS,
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

    var modalBackdrop = document.getElementById("bt-modal-backdrop");
    var modalBody = document.getElementById("bt-modal-body");
    var modalClose = document.getElementById("bt-modal-close");

    function openModal(type) {
      if (!modalBackdrop || !modalBody) return;
      modalBody.innerHTML = renderModalContent(type, state);
      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");

      var rsvpForm = document.getElementById("bt-rsvp-form");
      if (rsvpForm) {
        rsvpForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var guest = document.getElementById("rsvp-name").value.trim();
          var st = document.getElementById("rsvp-status").value;
          var msg = document.getElementById("bt-rsvp-msg");
          if (msg) {
            msg.innerHTML = '<div class="bt-feedback">Makasih banyak, ' + escapeHtml(guest) + "! Status (“" + escapeHtml(st) + "”) tercatat.</div>";
          }
        });
      }

      var wishForm = document.getElementById("bt-wish-form");
      if (wishForm) {
        wishForm.addEventListener("submit", function (e) {
          e.preventDefault();
          var wn = document.getElementById("wish-name").value.trim();
          var wt = document.getElementById("wish-text").value.trim();
          if (!wn || !wt) return;
          state.wishes.unshift({ name: wn, text: wt });
          var listEl = document.getElementById("bt-wish-list");
          if (listEl) {
            var item = document.createElement("div");
            item.className = "bt-wish-item";
            item.innerHTML = "<b>" + escapeHtml(wn) + "</b><p>" + escapeHtml(wt) + "</p>";
            listEl.insertBefore(item, listEl.firstChild);
          }
          wishForm.reset();
        });
      }

      var galCards = modalBody.querySelectorAll("[data-gal-idx]");
      var lightbox = document.getElementById("bt-gallery-lightbox");
      galCards.forEach(function (card) {
        card.addEventListener("click", function () {
          var idx = Number(card.getAttribute("data-gal-idx"));
          if (lightbox && BT.ASSETS.galleryCards[idx]) {
            lightbox.style.display = "block";
            lightbox.innerHTML = BT.ASSETS.galleryCards[idx];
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
          var km = document.getElementById("bt-kasih-msg");
          if (km) km.innerHTML = '<div class="bt-feedback">Nomor rekening ' + escapeHtml(val) + " disalin!</div>";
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

    BT.app = {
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
