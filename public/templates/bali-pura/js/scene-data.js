/* ============================================================================
   Pura Senja Bali (Candi Bentar Kertas) - Scene Blueprint & Baked Keyframes
   Keunikan mekanik 2.5D Bali:
   - Babak 1 membelah Candi Bentar kiri/kanan (x: 0 -> ±98px) sambil zoom 1.72x
   - Babak 2 menampilkan pembawa Gebogan 2-frame berjalan di depan Bale Bengong
   - Babak 3 membingkai Gunung Agung & mempelai di dalam lengkungan Kori Agung
   - Babak 4 tebing Pura Tanah Lot & 4 kelopak bunga Kamboja jatuh diagonal
   - Babak 5 pasangan Sembah 2-frame + 5 tombol menu interaktif
   - Transisi daur ulang z=60..63: Pintu ukir Kori + Mandala Teratai + Kamboja
   ============================================================================ */
(function (global) {
  "use strict";

  var BL = (global.BL = global.BL || {});

  BL.CONFIG = {
    lengthVh: 1060,
    autoScroll: {
      on: true,
      speed: 180
    },
    stage: {
      w: 390,
      h: 844,
      fit: "contain"
    },
    freezes: []
  };

  BL.THEMES = [
    { key: "ubud", name: "Senja Ubud", c1: "#FAF4E8", c2: "#1F574A" },
    { key: "nusa", name: "Purnama Nusa", c1: "#0B2226", c2: "#E8BC66" }
  ];

  var EASINGS = {
    linear: function (t) { return t; },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    inOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  };

  function lerp(a, b, t) {
    return Number((a + (b - a) * t).toFixed(4));
  }

  function bakeCurve(fromProps, toProps, steps, easeName) {
    var ease = EASINGS[easeName || "inOutSine"] || EASINGS.inOutSine;
    var count = Math.max(2, steps || 18);
    var keys = [];
    for (var i = 0; i < count; i++) {
      var u = i / (count - 1);
      var e = ease(u);
      var k = { at: Number((u * 100).toFixed(2)) };
      ["x", "y", "scale", "rotate", "opacity"].forEach(function (prop) {
        if (fromProps[prop] !== undefined || toProps[prop] !== undefined) {
          var def = prop === "scale" || prop === "opacity" ? 1 : 0;
          var v0 = fromProps[prop] !== undefined ? fromProps[prop] : def;
          var v1 = toProps[prop] !== undefined ? toProps[prop] : def;
          k[prop] = lerp(v0, v1, e);
        }
      });
      keys.push(k);
    }
    return keys;
  }

  var TRANSITION_PEAKS = [20.1, 42.1, 62.1, 82.1];
  var GLOBAL_FROM = 17.5;
  var GLOBAL_TO = 86.0;

  function toGlobalKey(pct, props) {
    var localAt = ((pct - GLOBAL_FROM) / (GLOBAL_TO - GLOBAL_FROM)) * 100;
    return Object.assign({ at: Number(localAt.toFixed(3)) }, props);
  }

  function buildDoorKeys(side) {
    var openX = side === "left" ? -360 : 360;
    var tilt = side === "left" ? 0.55 : -0.55;
    var keys = [toGlobalKey(GLOBAL_FROM, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.7, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p - 0.9, { x: side === "left" ? -110 : 110, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p - 0.2, { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.35, { x: 0, y: 0, scale: 1, rotate: tilt, opacity: 1 }));
      keys.push(toGlobalKey(p + 1.15, { x: side === "left" ? -140 : 140, y: 2, scale: 1, rotate: tilt * 0.4, opacity: 1 }));
      keys.push(toGlobalKey(p + 2.0, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
    return keys;
  }

  function buildMandalaKeys() {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.5, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 }));
      keys.push(toGlobalKey(p - 0.6, { x: 0, y: 34, scale: 0.92, rotate: -4, opacity: 0.88 }));
      keys.push(toGlobalKey(p + 0.05, { x: 0, y: 0, scale: 1.04, rotate: 8, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.85, { x: 0, y: -58, scale: 1.14, rotate: 22, opacity: 0.72 }));
      keys.push(toGlobalKey(p + 1.75, { x: 0, y: -165, scale: 1.26, rotate: 36, opacity: 0 }));
      keys.push(toGlobalKey(p + 1.85, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 }));
    return keys;
  }

  function buildBlossomBurstKeys(dx, dy, rotEnd) {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p + 0.15, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
      keys.push(toGlobalKey(p + 0.3, { x: dx * 0.16, y: dy * 0.16, scale: 0.86, rotate: rotEnd * 0.22, opacity: 0.92 }));
      keys.push(toGlobalKey(p + 1.1, { x: dx * 0.76, y: dy * 0.76, scale: 1.06, rotate: rotEnd * 0.76, opacity: 0.56 }));
      keys.push(toGlobalKey(p + 1.9, { x: dx, y: dy, scale: 1.18, rotate: rotEnd, opacity: 0 }));
      keys.push(toGlobalKey(p + 2.0, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
    return keys;
  }

  BL.SCENE_BLOCKS = [
    /* ======================================================================
       BABAK 1 (0% - 20.5%): GERBANG CANDI BENTAR
       ====================================================================== */
    {
      id: "act1-group",
      name: "Babak 1: Candi Bentar",
      zIndex: 10,
      tl: {
        on: true,
        from: 0,
        to: 20.5,
        clip: true,
        keys: [
          { at: 0, opacity: 1 },
          { at: 98, opacity: 1 },
          { at: 100, opacity: 0 }
        ]
      },
      children: [
        {
          id: "a1-sky",
          asset: "skySunset",
          zIndex: 1,
          cls: "bl-asal-50-75",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.1 }, 16) }
        },
        {
          id: "a1-agung",
          asset: "mountAgung",
          zIndex: 2,
          cls: "bl-asal-50-100",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1, opacity: 0.66 }, { scale: 1.12, opacity: 0.66 }, 16) }
        },
        {
          id: "a1-cloud-l",
          asset: "cloudLeft",
          zIndex: 2,
          cls: "bl-asal-0-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-cloud-r",
          asset: "cloudRight",
          zIndex: 2,
          cls: "bl-asal-100-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-subak",
          asset: "subakTerraces",
          zIndex: 4,
          cls: "bl-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 16) }
        },
        {
          id: "a1-couple",
          asset: "coupleBaliWelcome",
          zIndex: 6,
          cls: "bl-napas bl-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ y: 0, scale: 1 }, { y: 12, scale: 1.24 }, 16) }
        },
        /* Gerbang Candi Bentar membelah ke kiri & kanan saat kamera maju */
        {
          id: "a1-candi-l",
          asset: "candiLeft",
          zIndex: 7,
          cls: "bl-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -98, scale: 1.72 }, 22, "inOutQuad") }
        },
        {
          id: "a1-candi-r",
          asset: "candiRight",
          zIndex: 7,
          cls: "bl-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 98, scale: 1.72 }, 22, "inOutQuad") }
        },
        {
          id: "a1-penjor-l",
          asset: "penjorLeft",
          zIndex: 8,
          cls: "bl-ayun-atas bl-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-penjor-r",
          asset: "penjorRight",
          zIndex: 8,
          cls: "bl-ayun-atas bl-ayun-b bl-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-bird-1",
          asset: "bird",
          zIndex: 10,
          cls: "bl-kepak",
          box: { left: -90, top: 204, width: 78, height: 42 },
          tl: { on: true, from: 1.5, to: 18, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -6 }, { x: 520, y: -74, rotate: 4 }, 16, "linear") }
        },
        {
          id: "a1-bird-2",
          asset: "bird",
          zIndex: 10,
          cls: "bl-kepak",
          box: { left: -130, top: 244, width: 60, height: 34 },
          tl: { on: true, from: 2.5, to: 19, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -4 }, { x: 540, y: -56, rotate: 6 }, 16, "linear") }
        },
        {
          id: "a1-palm-tl",
          asset: "palmTopLeft",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -130, y: -90, scale: 1.6 }, 18) }
        },
        {
          id: "a1-palm-tr",
          asset: "palmTopRight",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 130, y: -90, scale: 1.6 }, 18) }
        },
        {
          id: "a1-fol-bl",
          asset: "foliageBottomLeft",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -120, y: 140, scale: 1.65 }, 18) }
        },
        {
          id: "a1-fol-br",
          asset: "foliageBottomRight",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 120, y: 140, scale: 1.65 }, 18) }
        }
      ]
    },
    {
      id: "a1-kabut",
      zIndex: 19,
      cls: "bl-kabut",
      box: { left: 26, top: 68, width: 338, height: 210 },
      tl: {
        on: true,
        from: 0,
        to: 11.5,
        clip: true,
        keys: [
          { at: 0, opacity: 0.94, scale: 1 },
          { at: 65, opacity: 0.94, scale: 1.02 },
          { at: 100, opacity: 0, scale: 1.08 }
        ]
      }
    },
    {
      id: "a1-title",
      zIndex: 30,
      html:
        '<div class="bl-text-panel" style="top: 84px;">' +
          '<p class="bl-eyebrow">The Wedding Of</p>' +
          '<h2 class="bl-display" style="font-size:44px;">Raka &amp; Kirana</h2>' +
          '<p class="bl-quote-sm" style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;margin-top:8px;">Sebuah Kisah di Senja Bali</p>' +
        '</div>',
      tl: {
        on: true,
        from: 0,
        to: 11.5,
        clip: true,
        keys: [
          { at: 0, y: 0, opacity: 1, scale: 1 },
          { at: 62, y: -4, opacity: 1, scale: 1.02 },
          { at: 100, y: -22, opacity: 0, scale: 1.06 }
        ]
      }
    },

    /* ======================================================================
       BABAK 2 (19.8% - 42.5%): TAMAN BALE & PEMBAWA GEBOGAN
       ====================================================================== */
    {
      id: "act2-group",
      name: "Babak 2: Taman Bale",
      zIndex: 10,
      tl: {
        on: true,
        from: 19.8,
        to: 42.5,
        clip: true,
        keys: [
          { at: 0, opacity: 1 },
          { at: 98, opacity: 1 },
          { at: 100, opacity: 0 }
        ]
      },
      children: [
        {
          id: "a2-bale",
          asset: "balePavilion",
          zIndex: 1,
          cls: "bl-asal-50-75",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a2-penjor-l",
          asset: "penjorLeft",
          zIndex: 5,
          cls: "bl-ayun-atas",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: -14, scale: 0.96 }, { x: -64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-penjor-r",
          asset: "penjorRight",
          zIndex: 5,
          cls: "bl-ayun-atas bl-ayun-b",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 14, scale: 0.96 }, { x: 64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-fol-bl",
          asset: "foliageBottomLeft",
          zIndex: 12,
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 0, y: 20, scale: 1 }, { x: -90, y: 110, scale: 1.45 }, 16) }
        },
        {
          id: "a2-fol-br",
          asset: "foliageBottomRight",
          zIndex: 12,
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 0, y: 20, scale: 1 }, { x: 90, y: 110, scale: 1.45 }, 16) }
        }
      ]
    },
    {
      id: "a2-walker",
      zIndex: 22,
      box: { left: 147, top: 520, width: 96, height: 170 },
      tl: {
        on: true,
        from: 21.0,
        to: 41.0,
        clip: true,
        keys: bakeCurve({ x: -175, y: 8, scale: 0.92, opacity: 1 }, { x: 175, y: 0, scale: 1.06, opacity: 1 }, 24, "linear")
      },
      children: [
        {
          id: "a2-walker-wrap",
          cls: "bl-langkah",
          zIndex: 1,
          children: [
            { id: "a2-w0", asset: "geboganWalk0", cls: "bl-fr bl-fr0 bl-fr-walk-0", zIndex: 1 },
            { id: "a2-w1", asset: "geboganWalk1", cls: "bl-fr bl-fr-walk-1", zIndex: 2 }
          ]
        }
      ]
    },
    {
      id: "a2-kabut",
      zIndex: 19,
      cls: "bl-kabut",
      box: { left: 16, top: 52, width: 358, height: 248 },
      tl: {
        on: true,
        from: 23.0,
        to: 39.5,
        clip: true,
        keys: [
          { at: 0, opacity: 0 },
          { at: 18, opacity: 0.94 },
          { at: 82, opacity: 0.94 },
          { at: 100, opacity: 0 }
        ]
      }
    },
    {
      id: "a2-poem",
      zIndex: 30,
      html:
        '<div class="bl-text-panel bl-text-panel--top">' +
          '<p class="bl-eyebrow">Om Swastiastu</p>' +
          '<p class="bl-quote">“Atas asung kertha wara nugraha Ida Sang Hyang Widhi Wasa, dua hati berpadu dalam restu alam dan budaya.”</p>' +
          '<p class="bl-quote-sm">Dengan penuh suka cita kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri upacara Pawiwahan kami.</p>' +
        '</div>',
      tl: {
        on: true,
        from: 23.5,
        to: 39.2,
        clip: true,
        keys: [
          { at: 0, y: 24, opacity: 0 },
          { at: 20, y: 0, opacity: 1 },
          { at: 82, y: -4, opacity: 1 },
          { at: 100, y: -20, opacity: 0 }
        ]
      }
    },

    /* ======================================================================
       BABAK 3 (41.8% - 62.5%): KORI AGUNG & PROFIL MEMPELAI
       ====================================================================== */
    {
      id: "act3-group",
      name: "Babak 3: Kori Agung & Mempelai",
      zIndex: 10,
      tl: {
        on: true,
        from: 41.8,
        to: 62.5,
        clip: true,
        keys: [
          { at: 0, opacity: 1 },
          { at: 98, opacity: 1 },
          { at: 100, opacity: 0 }
        ]
      },
      children: [
        {
          id: "a3-sky",
          asset: "skySunset",
          zIndex: 1,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.08 }, 14) }
        },
        {
          id: "a3-kori",
          asset: "koriAgungFrame",
          zIndex: 4,
          cls: "bl-asal-50-55",
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 18) }
        },
        {
          id: "a3-couple",
          asset: "coupleBaliWelcome",
          zIndex: 6,
          cls: "bl-napas",
          box: { left: 0, top: -186, width: 390, height: 844 },
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 0.72, opacity: 0.96 }, { scale: 0.84, opacity: 1 }, 16) }
        },
        {
          id: "a3-monstera-l",
          asset: "monsteraLeft",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -115, scale: 1.32 }, 16) }
        },
        {
          id: "a3-palms-r",
          asset: "palmsRight",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 115, scale: 1.32 }, 16) }
        }
      ]
    },
    {
      id: "a3-kabut",
      zIndex: 19,
      cls: "bl-kabut",
      box: { left: 18, top: 454, width: 354, height: 320 },
      tl: {
        on: true,
        from: 44.5,
        to: 59.8,
        clip: true,
        keys: [
          { at: 0, opacity: 0 },
          { at: 18, opacity: 0.96 },
          { at: 84, opacity: 0.96 },
          { at: 100, opacity: 0 }
        ]
      }
    },
    {
      id: "a3-profile",
      zIndex: 30,
      html:
        '<div class="bl-text-panel bl-text-panel--lower">' +
          '<div class="bl-couple-card">' +
            '<div>' +
              '<p class="bl-eyebrow">Putra Pertama</p>' +
              '<h3 class="bl-person-name">I Putu Raka Mahendra</h3>' +
              '<p class="bl-person-parents">Putra Bapak I Wayan Mahendra &amp; Ibu Ni Made Sari</p>' +
            '</div>' +
            '<div class="bl-divider"></div>' +
            '<div>' +
              '<p class="bl-eyebrow">Putri Kedua</p>' +
              '<h3 class="bl-person-name">Ni Luh Kirana Dewi</h3>' +
              '<p class="bl-person-parents">Putri Bapak I Ketut Sudarma &amp; Ibu Ni Nyoman Ayu</p>' +
            '</div>' +
          '</div>' +
        '</div>',
      tl: {
        on: true,
        from: 45.0,
        to: 59.5,
        clip: true,
        keys: [
          { at: 0, y: 26, opacity: 0 },
          { at: 20, y: 0, opacity: 1 },
          { at: 84, y: -4, opacity: 1 },
          { at: 100, y: -18, opacity: 0 }
        ]
      }
    },

    /* ======================================================================
       BABAK 4 (61.8% - 82.5%): PURA SENJA TANAH LOT & HARI BAHAGIA
       ====================================================================== */
    {
      id: "act4-group",
      name: "Babak 4: Pura Senja",
      zIndex: 10,
      tl: {
        on: true,
        from: 61.8,
        to: 82.5,
        clip: true,
        keys: [
          { at: 0, opacity: 1 },
          { at: 98, opacity: 1 },
          { at: 100, opacity: 0 }
        ]
      },
      children: [
        {
          id: "a4-cliff",
          asset: "tanahLotCliff",
          zIndex: 2,
          cls: "bl-asal-50-75",
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a4-palm-tl",
          asset: "palmTopLeft",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -110, y: -80, scale: 1.45 }, 16) }
        },
        {
          id: "a4-palm-tr",
          asset: "palmTopRight",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 110, y: -80, scale: 1.45 }, 16) }
        }
      ]
    },
    /* 4 Bunga Kamboja gugur diagonal */
    {
      id: "a4-kamboja-1",
      asset: "frangipani",
      zIndex: 28,
      box: { left: 48, top: -40, width: 24, height: 24 },
      tl: { on: true, from: 63.0, to: 73.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -20, opacity: 0.92 }, { x: 145, y: 820, rotate: 220, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kamboja-2",
      asset: "frangipani",
      zIndex: 28,
      box: { left: 196, top: -40, width: 20, height: 20 },
      tl: { on: true, from: 65.5, to: 76.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 15, opacity: 0.9 }, { x: -115, y: 820, rotate: -210, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kamboja-3",
      asset: "frangipani",
      zIndex: 28,
      box: { left: 312, top: -40, width: 26, height: 26 },
      tl: { on: true, from: 68.0, to: 78.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 0, opacity: 0.94 }, { x: -165, y: 840, rotate: 260, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kamboja-4",
      asset: "frangipani",
      zIndex: 28,
      box: { left: 122, top: -40, width: 22, height: 22 },
      tl: { on: true, from: 70.5, to: 80.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -30, opacity: 0.88 }, { x: 125, y: 820, rotate: 190, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kabut",
      zIndex: 19,
      cls: "bl-kabut",
      box: { left: 22, top: 64, width: 346, height: 240 },
      tl: {
        on: true,
        from: 64.5,
        to: 79.5,
        clip: true,
        keys: [
          { at: 0, opacity: 0 },
          { at: 18, opacity: 0.94 },
          { at: 84, opacity: 0.94 },
          { at: 100, opacity: 0 }
        ]
      }
    },
    {
      id: "a4-date",
      zIndex: 30,
      html:
        '<div class="bl-text-panel" style="top: 78px;">' +
          '<span class="bl-date-badge">Save The Date</span>' +
          '<h3 class="bl-display" style="font-size:35px;">Sabtu, 18 Sept 2027</h3>' +
          '<p class="bl-quote-sm" style="margin-top:10px;">' +
            '<strong>Upacara Pawiwahan:</strong> 09.00 WITA<br>' +
            '<strong>Resepsi Senja:</strong> 17.00 – 20.00 WITA<br>' +
            'Pendopo Alam Ubud, Gianyar, Bali' +
          '</p>' +
        '</div>',
      tl: {
        on: true,
        from: 65.0,
        to: 79.2,
        clip: true,
        keys: [
          { at: 0, y: 24, opacity: 0 },
          { at: 20, y: 0, opacity: 1 },
          { at: 84, y: -4, opacity: 1 },
          { at: 100, y: -18, opacity: 0 }
        ]
      }
    },

    /* ======================================================================
       BABAK 5 (81.8% - 100%): HALAMAN PENUTUP & MENU INTERAKTIF
       ====================================================================== */
    {
      id: "act5-group",
      name: "Babak 5: Penutup & Menu",
      zIndex: 10,
      tl: {
        on: true,
        from: 81.8,
        to: 100,
        clip: false,
        keys: [
          { at: 0, opacity: 0 },
          { at: 8, opacity: 1 },
          { at: 100, opacity: 1 }
        ]
      },
      children: [
        {
          id: "a5-garden",
          asset: "closingUbud",
          zIndex: 1,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ scale: 1.12 }, { scale: 1 }, 14) }
        },
        {
          id: "a5-penjor-l",
          asset: "penjorLeft",
          zIndex: 5,
          cls: "bl-ayun-atas",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-penjor-r",
          asset: "penjorRight",
          zIndex: 5,
          cls: "bl-ayun-atas bl-ayun-b",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: 30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-palm-tl",
          asset: "palmTopLeft",
          zIndex: 8,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -45, y: -30, scale: 0.92 }, { x: -12, y: -8, scale: 0.85 }, 12) }
        },
        {
          id: "a5-palm-tr",
          asset: "palmTopRight",
          zIndex: 8,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: 45, y: -30, scale: 0.92 }, { x: 12, y: -8, scale: 0.85 }, 12) }
        }
      ]
    },
    {
      id: "a5-couple",
      zIndex: 18,
      box: { left: 120, top: 222, width: 150, height: 188 },
      tl: {
        on: true,
        from: 83.0,
        to: 100,
        clip: false,
        keys: [
          { at: 0, y: 24, opacity: 0, scale: 0.94 },
          { at: 28, y: 0, opacity: 1, scale: 1 },
          { at: 100, y: 0, opacity: 1, scale: 1 }
        ]
      },
      children: [
        { id: "a5-c0", asset: "coupleSembah0", cls: "bl-fr bl-fr0 bl-fr-bow-0", zIndex: 1 },
        { id: "a5-c1", asset: "coupleSembah1", cls: "bl-fr bl-fr-bow-1", zIndex: 2 }
      ]
    },
    {
      id: "a5-kabut",
      zIndex: 19,
      cls: "bl-kabut-bawah",
      box: { left: 0, top: 390, width: 390, height: 454 },
      tl: {
        on: true,
        from: 83.0,
        to: 100,
        clip: false,
        keys: [
          { at: 0, opacity: 0 },
          { at: 24, opacity: 1 },
          { at: 100, opacity: 1 }
        ]
      }
    },
    {
      id: "a5-menu",
      zIndex: 30,
      cls: "is-interactive",
      html:
        '<div class="bl-menu-panel">' +
          '<p class="bl-eyebrow">Om Shanti Shanti Shanti Om</p>' +
          '<h3 class="bl-display" style="font-size:34px;">Raka &amp; Kirana</h3>' +
          '<p class="bl-quote-sm" style="margin-top:2px;">Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu.</p>' +
          '<div class="bl-menu-grid">' +
            '<button type="button" class="bl-menu-btn" data-modal="acara">Detail Acara</button>' +
            '<button type="button" class="bl-menu-btn" data-modal="rsvp">Konfirmasi RSVP</button>' +
            '<button type="button" class="bl-menu-btn" data-modal="ucapan">Doa &amp; Ucapan</button>' +
            '<button type="button" class="bl-menu-btn" data-modal="galeri">Galeri</button>' +
            '<button type="button" class="bl-menu-btn bl-menu-btn--wide" data-modal="kasih">Kirim Tanda Kasih</button>' +
          '</div>' +
        '</div>',
      tl: {
        on: true,
        from: 84.5,
        to: 100,
        clip: false,
        keys: [
          { at: 0, y: 34, opacity: 0 },
          { at: 32, y: 0, opacity: 1 },
          { at: 100, y: 0, opacity: 1 }
        ]
      }
    },

    /* ======================================================================
       TIRAI TRANSISI GLOBAL DAUR ULANG (z=60..63)
       ====================================================================== */
    {
      id: "tr-kori-right",
      asset: "koriDoorRight",
      zIndex: 60,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildDoorKeys("right") }
    },
    {
      id: "tr-kori-left",
      asset: "koriDoorLeft",
      zIndex: 61,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildDoorKeys("left") }
    },
    {
      id: "tr-mandala",
      asset: "padmaMandala",
      zIndex: 62,
      box: { left: 75, top: 302, width: 240, height: 240 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildMandalaKeys() }
    },
    {
      id: "tr-kamboja-1",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-175, -240, -140) }
    },
    {
      id: "tr-kamboja-2",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(180, -210, 160) }
    },
    {
      id: "tr-kamboja-3",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 22, height: 22 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-190, 90, -190) }
    },
    {
      id: "tr-kamboja-4",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(190, 130, 180) }
    },
    {
      id: "tr-kamboja-5",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 18, height: 18 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-85, -310, 120) }
    },
    {
      id: "tr-kamboja-6",
      asset: "frangipani",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(95, 290, -150) }
    }
  ];

  BL.INITIAL_WISHES = [
    { name: "Gede & Ayu", text: "Rahajeng nyalanin hidup baru Raka & Kirana! Semoga langgeng riwekasan." },
    { name: "Nadia Putri", text: "Selamat menempuh hidup baru, semoga selalu berbahagia seperti senja di Ubud." }
  ];
})(window);
