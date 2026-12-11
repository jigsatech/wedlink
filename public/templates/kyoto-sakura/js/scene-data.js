/* ============================================================================
   Lentera Senja Kyoto (Sakura Kertas) - Scene Blueprint & Baked Keyframes
   Struktur data meniru arsitektur Joglo Kertas:
   - CONFIG: panjang runway (1060vh), autoScroll (180px/detik), stage (390x844)
   - bakeCurve(): menghasilkan kurva easing yang dipanggang (pre-baked keyframes)
     sehingga interpolasi linear antar keyframe terasa melengkung halus
   - SCENE_BLOCKS: 5 babak + transisi global daur ulang (z=60..63)
   ============================================================================ */
(function (global) {
  "use strict";

  var SK = (global.SK = global.SK || {});

  SK.CONFIG = {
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

  SK.THEMES = [
    { key: "sakura", name: "Senja Sakura", c1: "#FDF2F0", c2: "#9B2C3E" },
    { key: "indigo", name: "Malam Indigo", c1: "#0E1A2E", c2: "#E3B86A" }
  ];

  /* Fungsi easing untuk memanggang (pre-bake) keyframe rapat ala lax.js */
  var EASINGS = {
    linear: function (t) { return t; },
    inOutSine: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    inOutQuad: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
    inCubic: function (t) { return t * t * t; }
  };

  function lerp(a, b, t) {
    return Number((a + (b - a) * t).toFixed(4));
  }

  /**
   * Menghasilkan array keyframe (0..100%) dengan kurva easing yang sudah dipanggang.
   */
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

  /**
   * Membangun keyframe tirai transisi global daur ulang (Shoji kiri/kanan,
   * kipas Sensu, atau ledakan kelopak Sakura) di titik-titik batas babak.
   */
  var TRANSITION_PEAKS = [20.1, 42.1, 62.1, 82.1];
  var GLOBAL_FROM = 17.5;
  var GLOBAL_TO = 86.0;

  function toGlobalKey(pct, props) {
    var localAt = ((pct - GLOBAL_FROM) / (GLOBAL_TO - GLOBAL_FROM)) * 100;
    return Object.assign({ at: Number(localAt.toFixed(3)) }, props);
  }

  function buildShojiKeys(side) {
    var closedX = 0;
    var openX = side === "left" ? -360 : 360;
    var tilt = side === "left" ? 0.65 : -0.65;
    var keys = [toGlobalKey(GLOBAL_FROM, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.7, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p - 0.9, { x: side === "left" ? -110 : 110, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p - 0.2, { x: closedX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.35, { x: closedX, y: 0, scale: 1, rotate: tilt, opacity: 1 }));
      keys.push(toGlobalKey(p + 1.15, { x: side === "left" ? -140 : 140, y: 2, scale: 1, rotate: tilt * 0.4, opacity: 1 }));
      keys.push(toGlobalKey(p + 2.0, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: openX, y: 0, scale: 1, rotate: 0, opacity: 1 }));
    return keys;
  }

  function buildSensuKeys() {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 170, scale: 0.68, rotate: -6, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.5, { x: 0, y: 170, scale: 0.68, rotate: -6, opacity: 0 }));
      keys.push(toGlobalKey(p - 0.6, { x: 0, y: 36, scale: 0.92, rotate: -2, opacity: 0.85 }));
      keys.push(toGlobalKey(p + 0.05, { x: 0, y: 0, scale: 1.02, rotate: 1.2, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.85, { x: 0, y: -64, scale: 1.12, rotate: -1.5, opacity: 0.72 }));
      keys.push(toGlobalKey(p + 1.75, { x: 0, y: -165, scale: 1.24, rotate: -3, opacity: 0 }));
      keys.push(toGlobalKey(p + 1.85, { x: 0, y: 170, scale: 0.68, rotate: -6, opacity: 0 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: 0, y: 170, scale: 0.68, rotate: -6, opacity: 0 }));
    return keys;
  }

  function buildPetalBurstKeys(dx, dy, rotEnd) {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p + 0.15, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
      keys.push(toGlobalKey(p + 0.3, { x: dx * 0.15, y: dy * 0.15, scale: 0.85, rotate: rotEnd * 0.2, opacity: 0.9 }));
      keys.push(toGlobalKey(p + 1.1, { x: dx * 0.75, y: dy * 0.75, scale: 1.05, rotate: rotEnd * 0.75, opacity: 0.55 }));
      keys.push(toGlobalKey(p + 1.9, { x: dx, y: dy, scale: 1.18, rotate: rotEnd, opacity: 0 }));
      keys.push(toGlobalKey(p + 2.0, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: 0, y: 0, scale: 0.65, rotate: 0, opacity: 0 }));
    return keys;
  }

  /* Daftar blok adegan di dalam stage 390x844 */
  SK.SCENE_BLOCKS = [
    /* ======================================================================
       BABAK 1 (0% - 20.5%): GERBANG TORII KYOTO
       Dolly-in 2.5D: latar belakang zoom pelan (1.0 -> 1.10), gerbang Torii
       zoom kuat (1.0 -> 1.72), ranting depan tersibak ke luar layar (1.0 -> 1.65)
       ====================================================================== */
    {
      id: "act1-group",
      name: "Babak 1: Gerbang Torii",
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
          asset: "skyPaper",
          zIndex: 1,
          cls: "sk-asal-50-75",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.1 }, 16) }
        },
        {
          id: "a1-fuji",
          asset: "mountFuji",
          zIndex: 2,
          cls: "sk-asal-50-100",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1, opacity: 0.62 }, { scale: 1.12, opacity: 0.62 }, 16) }
        },
        {
          id: "a1-cloud-l",
          asset: "cloudLeft",
          zIndex: 2,
          cls: "sk-asal-0-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-cloud-r",
          asset: "cloudRight",
          zIndex: 2,
          cls: "sk-asal-100-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-hills",
          asset: "hillsAndPagoda",
          zIndex: 4,
          cls: "sk-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 16) }
        },
        {
          id: "a1-couple",
          asset: "coupleWelcome",
          zIndex: 6,
          cls: "sk-napas sk-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ y: 0, scale: 1 }, { y: 12, scale: 1.24 }, 16) }
        },
        {
          id: "a1-torii",
          asset: "toriiGate",
          zIndex: 7,
          cls: "sk-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.72 }, 22, "inOutQuad") }
        },
        {
          id: "a1-lantern-l",
          asset: "lanternLeft",
          zIndex: 8,
          cls: "sk-ayun-atas sk-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -92, scale: 1.32 }, 16) }
        },
        {
          id: "a1-lantern-r",
          asset: "lanternRight",
          zIndex: 8,
          cls: "sk-ayun-atas sk-ayun-b sk-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 92, scale: 1.32 }, 16) }
        },
        {
          id: "a1-crane-1",
          asset: "crane",
          zIndex: 10,
          cls: "sk-kepak",
          box: { left: -90, top: 210, width: 82, height: 46 },
          tl: { on: true, from: 1.5, to: 18, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -6 }, { x: 520, y: -74, rotate: 4 }, 16, "linear") }
        },
        {
          id: "a1-crane-2",
          asset: "crane",
          zIndex: 10,
          cls: "sk-kepak",
          box: { left: -130, top: 248, width: 64, height: 36 },
          tl: { on: true, from: 2.5, to: 19, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -4 }, { x: 540, y: -56, rotate: 6 }, 16, "linear") }
        },
        {
          id: "a1-sakura-tl",
          asset: "sakuraTopLeft",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -130, y: -90, scale: 1.6 }, 18) }
        },
        {
          id: "a1-sakura-tr",
          asset: "sakuraTopRight",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 130, y: -90, scale: 1.6 }, 18) }
        },
        {
          id: "a1-sakura-bl",
          asset: "sakuraBottomLeft",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -120, y: 140, scale: 1.65 }, 18) }
        },
        {
          id: "a1-sakura-br",
          asset: "sakuraBottomRight",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 120, y: 140, scale: 1.65 }, 18) }
        }
      ]
    },
    {
      id: "a1-kabut",
      zIndex: 19,
      cls: "sk-kabut",
      box: { left: 26, top: 68, width: 338, height: 210 },
      tl: {
        on: true,
        from: 0,
        to: 11.5,
        clip: true,
        keys: [
          { at: 0, opacity: 0.92, scale: 1 },
          { at: 65, opacity: 0.92, scale: 1.02 },
          { at: 100, opacity: 0, scale: 1.08 }
        ]
      }
    },
    {
      id: "a1-title",
      zIndex: 30,
      html:
        '<div class="sk-text-panel" style="top: 86px;">' +
          '<p class="sk-eyebrow">The Wedding Of</p>' +
          '<h2 class="sk-display" style="font-size:44px;">Kenji &amp; Hana</h2>' +
          '<p class="sk-quote-sm" style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;margin-top:8px;">Sebuah Kisah di Kyoto</p>' +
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
       BABAK 2 (19.8% - 42.5%): TAMAN LENTERA & PEMBAWA LENTERA
       Sprite 2-frame berjalan + kata pembuka berjeda
       ====================================================================== */
    {
      id: "act2-group",
      name: "Babak 2: Taman Lentera",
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
          id: "a2-pavilion",
          asset: "gardenPavilion",
          zIndex: 1,
          cls: "sk-asal-50-75",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a2-lantern-l",
          asset: "lanternLeft",
          zIndex: 5,
          cls: "sk-ayun-atas",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: -16, scale: 0.96 }, { x: -64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-lantern-r",
          asset: "lanternRight",
          zIndex: 5,
          cls: "sk-ayun-atas sk-ayun-b",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 16, scale: 0.96 }, { x: 64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-sakura-bl",
          asset: "sakuraBottomLeft",
          zIndex: 12,
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 0, y: 20, scale: 1 }, { x: -90, y: 110, scale: 1.45 }, 16) }
        },
        {
          id: "a2-sakura-br",
          asset: "sakuraBottomRight",
          zIndex: 12,
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: 0, y: 20, scale: 1 }, { x: 90, y: 110, scale: 1.45 }, 16) }
        }
      ]
    },
    /* Pembawa lentera 2-frame sprite berjalan melintasi taman */
    {
      id: "a2-walker",
      zIndex: 22,
      box: { left: 146, top: 534, width: 98, height: 152 },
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
          cls: "sk-langkah",
          zIndex: 1,
          children: [
            { id: "a2-w0", asset: "walkerFrame0", cls: "sk-fr sk-fr0 sk-fr-walk-0", zIndex: 1 },
            { id: "a2-w1", asset: "walkerFrame1", cls: "sk-fr sk-fr-walk-1", zIndex: 2 }
          ]
        }
      ]
    },
    {
      id: "a2-kabut",
      zIndex: 19,
      cls: "sk-kabut",
      box: { left: 20, top: 68, width: 350, height: 230 },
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
        '<div class="sk-text-panel sk-text-panel--top">' +
          '<p class="sk-eyebrow">Assalamu’alaikum Wr. Wb.</p>' +
          '<p class="sk-quote">“Dua langkah yang dipertemukan di bawah guguran sakura, kini berjanji berjalan searah selamanya.”</p>' +
          '<p class="sk-quote-sm">Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Anda menghadiri momen sakral pernikahan kami.</p>' +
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
       BABAK 3 (41.8% - 62.5%): PAVILIUN MARUMADO & PROFIL MEMPELAI
       Jendela bundar Marumado memperlihatkan Gunung Fuji, bonsai/bambu tersibak
       ====================================================================== */
    {
      id: "act3-group",
      name: "Babak 3: Paviliun Mempelai",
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
          asset: "skyPaper",
          zIndex: 1,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.08 }, 14) }
        },
        {
          id: "a3-marumado",
          asset: "marumadoFrame",
          zIndex: 4,
          cls: "sk-asal-50-55",
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 18) }
        },
        {
          id: "a3-couple",
          asset: "coupleWelcome",
          zIndex: 6,
          cls: "sk-napas",
          box: { left: 0, top: -180, width: 390, height: 844 },
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 0.72, opacity: 0.95 }, { scale: 0.84, opacity: 1 }, 16) }
        },
        {
          id: "a3-bonsai-l",
          asset: "bonsaiLeft",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -115, scale: 1.32 }, 16) }
        },
        {
          id: "a3-bamboo-r",
          asset: "bambooRight",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 115, scale: 1.32 }, 16) }
        }
      ]
    },
    {
      id: "a3-kabut",
      zIndex: 19,
      cls: "sk-kabut",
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
        '<div class="sk-text-panel sk-text-panel--lower">' +
          '<div class="sk-couple-card">' +
            '<div>' +
              '<p class="sk-eyebrow">Putra Pertama</p>' +
              '<h3 class="sk-person-name">Kenji Takahashi</h3>' +
              '<p class="sk-person-parents">Putra Bapak Haruto Takahashi &amp; Ibu Mei Lin</p>' +
            '</div>' +
            '<div class="sk-divider"></div>' +
            '<div>' +
              '<p class="sk-eyebrow">Putri Kedua</p>' +
              '<h3 class="sk-person-name">Hana Wijaya</h3>' +
              '<p class="sk-person-parents">Putri Bapak Hendra Wijaya &amp; Ibu Sekar Ayu</p>' +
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
       BABAK 4 (61.8% - 82.5%): JEMBATAN SENJA & HARI BAHAGIA
       Jembatan merah di atas kolam + 4 kelopak sakura gugur diagonal
       ====================================================================== */
    {
      id: "act4-group",
      name: "Babak 4: Jembatan Senja",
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
          id: "a4-bridge",
          asset: "bridgeAndPond",
          zIndex: 2,
          cls: "sk-asal-50-75",
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a4-sakura-tl",
          asset: "sakuraTopLeft",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -110, y: -80, scale: 1.45 }, 16) }
        },
        {
          id: "a4-sakura-tr",
          asset: "sakuraTopRight",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 110, y: -80, scale: 1.45 }, 16) }
        }
      ]
    },
    /* 4 kelopak sakura jatuh melayang */
    {
      id: "a4-petal-1",
      asset: "petal",
      zIndex: 28,
      box: { left: 52, top: -40, width: 22, height: 22 },
      tl: { on: true, from: 63.0, to: 73.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -20, opacity: 0.9 }, { x: 140, y: 820, rotate: 220, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-petal-2",
      asset: "petal",
      zIndex: 28,
      box: { left: 190, top: -40, width: 18, height: 18 },
      tl: { on: true, from: 65.5, to: 76.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 15, opacity: 0.88 }, { x: -110, y: 820, rotate: -210, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-petal-3",
      asset: "petal",
      zIndex: 28,
      box: { left: 310, top: -40, width: 24, height: 24 },
      tl: { on: true, from: 68.0, to: 78.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 0, opacity: 0.92 }, { x: -165, y: 840, rotate: 260, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-petal-4",
      asset: "petal",
      zIndex: 28,
      box: { left: 120, top: -40, width: 20, height: 20 },
      tl: { on: true, from: 70.5, to: 80.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -30, opacity: 0.85 }, { x: 120, y: 820, rotate: 190, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kabut",
      zIndex: 19,
      cls: "sk-kabut",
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
        '<div class="sk-text-panel" style="top: 78px;">' +
          '<span class="sk-date-badge">Save The Date</span>' +
          '<h3 class="sk-display" style="font-size:36px;">Minggu, 20 Juni 2027</h3>' +
          '<p class="sk-quote-sm" style="margin-top:10px;">' +
            '<strong>Akad Nikah:</strong> 09.00 WIB<br>' +
            '<strong>Resepsi Senja:</strong> 16.00 – 19.00 WIB<br>' +
            'Paviliun Taman Sakura, Bandung' +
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
       clip: false agar tombol tetap tampil dan bisa diklik saat timeline 100%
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
          asset: "closingGarden",
          zIndex: 1,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ scale: 1.12 }, { scale: 1 }, 14) }
        },
        {
          id: "a5-lantern-l",
          asset: "lanternLeft",
          zIndex: 5,
          cls: "sk-ayun-atas",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-lantern-r",
          asset: "lanternRight",
          zIndex: 5,
          cls: "sk-ayun-atas sk-ayun-b",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: 30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-sakura-tl",
          asset: "sakuraTopLeft",
          zIndex: 8,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -45, y: -30, scale: 0.92 }, { x: -16, y: -10, scale: 0.85 }, 12) }
        },
        {
          id: "a5-sakura-tr",
          asset: "sakuraTopRight",
          zIndex: 8,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: 45, y: -30, scale: 0.92 }, { x: 16, y: -10, scale: 0.85 }, 12) }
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
        { id: "a5-c0", asset: "coupleClose0", cls: "sk-fr sk-fr0 sk-fr-bow-0", zIndex: 1 },
        { id: "a5-c1", asset: "coupleClose1", cls: "sk-fr sk-fr-bow-1", zIndex: 2 }
      ]
    },
    {
      id: "a5-kabut",
      zIndex: 19,
      cls: "sk-kabut-bawah",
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
        '<div class="sk-menu-panel">' +
          '<p class="sk-eyebrow">Merupakan Kehormatan Bagi Kami</p>' +
          '<h3 class="sk-display" style="font-size:34px;">Kenji &amp; Hana</h3>' +
          '<p class="sk-quote-sm" style="margin-top:2px;">Apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>' +
          '<div class="sk-menu-grid">' +
            '<button type="button" class="sk-menu-btn" data-modal="acara">Detail Acara</button>' +
            '<button type="button" class="sk-menu-btn" data-modal="rsvp">Konfirmasi RSVP</button>' +
            '<button type="button" class="sk-menu-btn" data-modal="ucapan">Doa &amp; Ucapan</button>' +
            '<button type="button" class="sk-menu-btn" data-modal="galeri">Galeri</button>' +
            '<button type="button" class="sk-menu-btn sk-menu-btn--wide" data-modal="kasih">Kirim Tanda Kasih</button>' +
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
       9 layer dipakai ulang di seluruh batas antar-babak (20.1%, 42.1%, 62.1%, 82.1%)
       ====================================================================== */
    {
      id: "tr-shoji-right",
      asset: "shojiRight",
      zIndex: 60,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildShojiKeys("right") }
    },
    {
      id: "tr-shoji-left",
      asset: "shojiLeft",
      zIndex: 61,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildShojiKeys("left") }
    },
    {
      id: "tr-sensu",
      asset: "sensuFan",
      zIndex: 62,
      box: { left: 75, top: 312, width: 240, height: 220 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildSensuKeys() }
    },
    {
      id: "tr-petal-1",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(-175, -240, -140) }
    },
    {
      id: "tr-petal-2",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(180, -210, 160) }
    },
    {
      id: "tr-petal-3",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 22, height: 22 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(-190, 90, -190) }
    },
    {
      id: "tr-petal-4",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(190, 130, 180) }
    },
    {
      id: "tr-petal-5",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 18, height: 18 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(-85, -310, 120) }
    },
    {
      id: "tr-petal-6",
      asset: "petal",
      zIndex: 63,
      box: { left: 184, top: 410, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildPetalBurstKeys(95, 290, -150) }
    }
  ];

  SK.INITIAL_WISHES = [
    { name: "Rina & Dimas", text: "Selamat menempuh hidup baru Kenji & Hana! Semoga selalu hangat seperti senja di Kyoto." },
    { name: "Budi Santoso", text: "Barakallahu lakuma, semoga menjadi keluarga yang sakinah, mawaddah, warahmah." }
  ];
})(window);
