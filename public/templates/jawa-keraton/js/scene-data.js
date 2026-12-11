/* ============================================================================
   Keraton Senja Jawa (Wayang & Gebyok Kertas) - Scene Blueprint & Baked Keyframes
   ============================================================================ */
(function (global) {
  "use strict";

  var JW = (global.JW = global.JW || {});

  JW.CONFIG = {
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

  JW.THEMES = [
    { key: "sogan", name: "Sogan Keraton", c1: "#FAF3E6", c2: "#6B3E26" },
    { key: "kraton", name: "Malam Kraton", c1: "#101926", c2: "#E9BE62" }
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

  function buildCurtainKeys(side) {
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

  function buildGununganKeys() {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 170, scale: 0.68, rotate: -4, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.5, { x: 0, y: 170, scale: 0.68, rotate: -4, opacity: 0 }));
      keys.push(toGlobalKey(p - 0.6, { x: 0, y: 34, scale: 0.92, rotate: -1, opacity: 0.88 }));
      keys.push(toGlobalKey(p + 0.05, { x: 0, y: 0, scale: 1.03, rotate: 1.2, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.85, { x: 0, y: -58, scale: 1.12, rotate: -1.2, opacity: 0.72 }));
      keys.push(toGlobalKey(p + 1.75, { x: 0, y: -165, scale: 1.22, rotate: -3, opacity: 0 }));
      keys.push(toGlobalKey(p + 1.85, { x: 0, y: 170, scale: 0.68, rotate: -4, opacity: 0 }));
    });

    keys.push(toGlobalKey(GLOBAL_TO, { x: 0, y: 170, scale: 0.68, rotate: -4, opacity: 0 }));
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

  JW.SCENE_BLOCKS = [
    /* ======================================================================
       BABAK 1 (0% - 20.5%): PENDOPO JOGLO & GEBYOK
       ====================================================================== */
    {
      id: "act1-group",
      name: "Babak 1: Pendopo Joglo",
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
          asset: "skyJawa",
          zIndex: 1,
          cls: "jw-asal-50-75",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.1 }, 16) }
        },
        {
          id: "a1-horizon",
          asset: "prambananHorizon",
          zIndex: 2,
          cls: "jw-asal-50-100",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1, opacity: 0.62 }, { scale: 1.12, opacity: 0.62 }, 16) }
        },
        {
          id: "a1-cloud-l",
          asset: "megaMendungLeft",
          zIndex: 2,
          cls: "jw-asal-0-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-cloud-r",
          asset: "megaMendungRight",
          zIndex: 2,
          cls: "jw-asal-100-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-courtyard",
          asset: "pendopoCourtyard",
          zIndex: 4,
          cls: "jw-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 16) }
        },
        {
          id: "a1-couple",
          asset: "coupleJawaWelcome",
          zIndex: 6,
          cls: "jw-napas jw-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ y: 0, scale: 1 }, { y: 12, scale: 1.24 }, 16) }
        },
        {
          id: "a1-gebyok",
          asset: "gebyokFrame",
          zIndex: 7,
          cls: "jw-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.72 }, 22, "inOutQuad") }
        },
        {
          id: "a1-robyong",
          asset: "lampuRobyong",
          zIndex: 8,
          cls: "jw-ayun-atas jw-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ y: 0, scale: 1 }, { y: -38, scale: 1.5 }, 18) }
        },
        {
          id: "a1-janur-l",
          asset: "janurLeft",
          zIndex: 9,
          cls: "jw-ayun-atas jw-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-janur-r",
          asset: "janurRight",
          zIndex: 9,
          cls: "jw-ayun-atas jw-ayun-b jw-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-bird-1",
          asset: "perkutut",
          zIndex: 10,
          cls: "jw-kepak",
          box: { left: -90, top: 196, width: 78, height: 42 },
          tl: { on: true, from: 1.5, to: 18, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -6 }, { x: 520, y: -74, rotate: 4 }, 16, "linear") }
        },
        {
          id: "a1-bird-2",
          asset: "perkutut",
          zIndex: 10,
          cls: "jw-kepak",
          box: { left: -130, top: 238, width: 60, height: 34 },
          tl: { on: true, from: 2.5, to: 19, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -4 }, { x: 540, y: -56, rotate: 6 }, 16, "linear") }
        },
        {
          id: "a1-melati-tl",
          asset: "melatiTopLeft",
          zIndex: 13,
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -130, y: -90, scale: 1.6 }, 18) }
        },
        {
          id: "a1-melati-tr",
          asset: "melatiTopRight",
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
      cls: "jw-kabut",
      box: { left: 26, top: 58, width: 338, height: 196 },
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
        '<div class="jw-text-panel" style="top: 74px;">' +
          '<p class="jw-eyebrow">The Wedding Of</p>' +
          '<h2 class="jw-display" style="font-size:42px;">Aditya &amp; Sekar</h2>' +
          '<p class="jw-quote-sm" style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;margin-top:8px;">Sebuah Kisah di Keraton Jawa</p>' +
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
       BABAK 2 (19.8% - 42.5%): PELATARAN PENDOPO & ABDI DALEM SONGSONG
       ====================================================================== */
    {
      id: "act2-group",
      name: "Babak 2: Pelataran Pendopo",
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
          id: "a2-pendopo",
          asset: "pendopoSokoGuru",
          zIndex: 1,
          cls: "jw-asal-50-75",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a2-janur-l",
          asset: "janurLeft",
          zIndex: 5,
          cls: "jw-ayun-atas",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: -14, scale: 0.96 }, { x: -64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-janur-r",
          asset: "janurRight",
          zIndex: 5,
          cls: "jw-ayun-atas jw-ayun-b",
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
      box: { left: 139, top: 530, width: 112, height: 162 },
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
          cls: "jw-langkah",
          zIndex: 1,
          children: [
            { id: "a2-w0", asset: "abdiDalemWalk0", cls: "jw-fr jw-fr0 jw-fr-walk-0", zIndex: 1 },
            { id: "a2-w1", asset: "abdiDalemWalk1", cls: "jw-fr jw-fr-walk-1", zIndex: 2 }
          ]
        }
      ]
    },
    {
      id: "a2-kabut",
      zIndex: 19,
      cls: "jw-kabut",
      box: { left: 16, top: 50, width: 358, height: 248 },
      tl: {
        on: true,
        from: 23.0,
        to: 39.5,
        clip: true,
        keys: [
          { at: 0, opacity: 0 },
          { at: 18, opacity: 0.95 },
          { at: 82, opacity: 0.95 },
          { at: 100, opacity: 0 }
        ]
      }
    },
    {
      id: "a2-pambuka",
      zIndex: 30,
      html:
        '<div class="jw-text-panel jw-text-panel--top">' +
          '<p class="jw-eyebrow">Assalamu’alaikum Wr. Wb.</p>' +
          '<p class="jw-quote">“Mugi dadosa pasangan ingkang sakinah, mawaddah, warahmah, sesarengan ngantos kaken-kaken lan ninen-ninen.”</p>' +
          '<p class="jw-quote-sm">Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i menghadiri walimatul ursy kami.</p>' +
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
       BABAK 3 (41.8% - 62.5%): KROBONGAN & PROFIL MEMPELAI
       ====================================================================== */
    {
      id: "act3-group",
      name: "Babak 3: Krobongan & Mempelai",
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
          asset: "skyJawa",
          zIndex: 1,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.08 }, 14) }
        },
        {
          id: "a3-krobongan",
          asset: "krobonganFrame",
          zIndex: 4,
          cls: "jw-asal-50-55",
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 18) }
        },
        {
          id: "a3-couple",
          asset: "coupleJawaWelcome",
          zIndex: 6,
          cls: "jw-napas",
          box: { left: 0, top: -186, width: 390, height: 844 },
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 0.72, opacity: 0.96 }, { scale: 0.84, opacity: 1 }, 16) }
        },
        {
          id: "a3-kembar-l",
          asset: "kembarMayangLeft",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -115, scale: 1.32 }, 16) }
        },
        {
          id: "a3-kembar-r",
          asset: "kembarMayangRight",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 115, scale: 1.32 }, 16) }
        }
      ]
    },
    {
      id: "a3-kabut",
      zIndex: 19,
      cls: "jw-kabut",
      box: { left: 18, top: 452, width: 354, height: 320 },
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
        '<div class="jw-text-panel jw-text-panel--lower">' +
          '<div class="jw-couple-card">' +
            '<div>' +
              '<p class="jw-eyebrow">Putra Pertama</p>' +
              '<h3 class="jw-person-name">Raden Bagus Aditya Nugroho</h3>' +
              '<p class="jw-person-parents">Putra Bapak K.R.T. Hendro Nugroho &amp; Ibu R.Ay. Retno Kusuma</p>' +
            '</div>' +
            '<div class="jw-divider"></div>' +
            '<div>' +
              '<p class="jw-eyebrow">Putri Kedua</p>' +
              '<h3 class="jw-person-name">Sekar Ayuningtyas</h3>' +
              '<p class="jw-person-parents">Putri Bapak Ir. Bambang Santoso &amp; Ibu Sri Hartati</p>' +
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
       BABAK 4 (61.8% - 82.5%): CANDI PRAMBANAN SENJA & HARI BAHAGIA
       ====================================================================== */
    {
      id: "act4-group",
      name: "Babak 4: Prambanan Senja",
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
          id: "a4-candi",
          asset: "candiPrambananSunset",
          zIndex: 2,
          cls: "jw-asal-50-75",
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a4-melati-tl",
          asset: "melatiTopLeft",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -110, y: -80, scale: 1.45 }, 16) }
        },
        {
          id: "a4-melati-tr",
          asset: "melatiTopRight",
          zIndex: 10,
          tl: { on: true, from: 61.8, to: 82.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 110, y: -80, scale: 1.45 }, 16) }
        }
      ]
    },
    /* 4 kelopak Melati jatuh diagonal */
    {
      id: "a4-melati-1",
      asset: "melatiGold",
      zIndex: 28,
      box: { left: 48, top: -40, width: 24, height: 24 },
      tl: { on: true, from: 63.0, to: 73.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -20, opacity: 0.92 }, { x: 145, y: 820, rotate: 220, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-2",
      asset: "melatiGold",
      zIndex: 28,
      box: { left: 196, top: -40, width: 20, height: 20 },
      tl: { on: true, from: 65.5, to: 76.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 15, opacity: 0.9 }, { x: -115, y: 820, rotate: -210, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-3",
      asset: "melatiGold",
      zIndex: 28,
      box: { left: 312, top: -40, width: 26, height: 26 },
      tl: { on: true, from: 68.0, to: 78.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 0, opacity: 0.94 }, { x: -165, y: 840, rotate: 260, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-4",
      asset: "melatiGold",
      zIndex: 28,
      box: { left: 122, top: -40, width: 22, height: 22 },
      tl: { on: true, from: 70.5, to: 80.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -30, opacity: 0.88 }, { x: 125, y: 820, rotate: 190, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kabut",
      zIndex: 19,
      cls: "jw-kabut",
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
        '<div class="jw-text-panel" style="top: 78px;">' +
          '<span class="jw-date-badge">Save The Date</span>' +
          '<h3 class="jw-display" style="font-size:35px;">Sabtu, 27 Nov 2027</h3>' +
          '<p class="jw-quote-sm" style="margin-top:10px;">' +
            '<strong>Akad Nikah &amp; Panggih:</strong> 08.00 WIB<br>' +
            '<strong>Resepsi Pahargyan:</strong> 11.00 – 14.00 WIB<br>' +
            'Pendopo Ndalem Keraton, Yogyakarta' +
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
          asset: "closingKeraton",
          zIndex: 1,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ scale: 1.12 }, { scale: 1 }, 14) }
        },
        {
          id: "a5-janur-l",
          asset: "janurLeft",
          zIndex: 5,
          cls: "jw-ayun-atas",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-janur-r",
          asset: "janurRight",
          zIndex: 5,
          cls: "jw-ayun-atas jw-ayun-b",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: 30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-melati-tl",
          asset: "melatiTopLeft",
          zIndex: 8,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -45, y: -30, scale: 0.92 }, { x: -12, y: -8, scale: 0.85 }, 12) }
        },
        {
          id: "a5-melati-tr",
          asset: "melatiTopRight",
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
        { id: "a5-c0", asset: "coupleJawaBow0", cls: "jw-fr jw-fr0 jw-fr-bow-0", zIndex: 1 },
        { id: "a5-c1", asset: "coupleJawaBow1", cls: "jw-fr jw-fr-bow-1", zIndex: 2 }
      ]
    },
    {
      id: "a5-kabut",
      zIndex: 19,
      cls: "jw-kabut-bawah",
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
        '<div class="jw-menu-panel">' +
          '<p class="jw-eyebrow">Matur Nuwun Sanget</p>' +
          '<h3 class="jw-display" style="font-size:33px;">Aditya &amp; Sekar</h3>' +
          '<p class="jw-quote-sm" style="margin-top:2px;">Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu.</p>' +
          '<div class="jw-menu-grid">' +
            '<button type="button" class="jw-menu-btn" data-modal="acara">Detail Acara</button>' +
            '<button type="button" class="jw-menu-btn" data-modal="rsvp">Konfirmasi RSVP</button>' +
            '<button type="button" class="jw-menu-btn" data-modal="ucapan">Doa &amp; Ucapan</button>' +
            '<button type="button" class="jw-menu-btn" data-modal="galeri">Galeri</button>' +
            '<button type="button" class="jw-menu-btn jw-menu-btn--wide" data-modal="kasih">Kirim Tanda Kasih</button>' +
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
      id: "tr-parang-right",
      asset: "batikParangRight",
      zIndex: 60,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildCurtainKeys("right") }
    },
    {
      id: "tr-parang-left",
      asset: "batikParangLeft",
      zIndex: 61,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildCurtainKeys("left") }
    },
    {
      id: "tr-gunungan",
      asset: "gununganWayang",
      zIndex: 62,
      box: { left: 75, top: 312, width: 240, height: 220 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildGununganKeys() }
    },
    {
      id: "tr-melati-1",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-175, -240, -140) }
    },
    {
      id: "tr-melati-2",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(180, -210, 160) }
    },
    {
      id: "tr-melati-3",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 22, height: 22 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-190, 90, -190) }
    },
    {
      id: "tr-melati-4",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(190, 130, 180) }
    },
    {
      id: "tr-melati-5",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 18, height: 18 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-85, -310, 120) }
    },
    {
      id: "tr-melati-6",
      asset: "melatiGold",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(95, 290, -150) }
    }
  ];

  JW.INITIAL_WISHES = [
    { name: "Mas Agung & Mbak Rini", text: "Sugeng mangayubagya Aditya & Sekar! Mugi langgeng salawasipun." },
    { name: "Keluarga Solo", text: "Selamat menempuh hidup baru, semoga menjadi keluarga sakinah mawaddah warahmah." }
  ];
})(window);
