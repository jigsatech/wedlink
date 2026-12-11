/* ============================================================================
   Rumah Bapang Betawi (Ondel-Ondel Kertas) - Scene Blueprint & Baked Keyframes
   Keunikan mekanik 2.5D Adat Betawi:
   - Babak 1 menembus bingkai atap Gigi Balang (scale 1 -> 1.70) sementara
     sepasang Ondel-Ondel tersibak keluar (x: 0 -> ±105px, scale 1 -> 1.55)
   - Babak 2 iring-iringan pembawa Roti Buaya 2-frame diiringi pantun Betawi
   - Babak 3 pelaminan lengkung Gigi Balang & profil kedua mempelai
   - Babak 4 Pendopo tepi danau Setu Babakan & 4 kelopak Melati jatuh diagonal
   - Babak 5 halaman Betawi penutup + 5 tombol menu interaktif
   - Transisi daur ulang z=60..63: Pintu Jalusi + Bintang Betawi + Melati
   ============================================================================ */
(function (global) {
  "use strict";

  var BT = (global.BT = global.BT || {});

  BT.CONFIG = {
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

  BT.THEMES = [
    { key: "betawi", name: "Surya Betawi", c1: "#FDF6EA", c2: "#146356" },
    { key: "batavia", name: "Malam Batavia", c1: "#0D2024", c2: "#E8BC5F" }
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

  function buildStarKeys() {
    var keys = [toGlobalKey(GLOBAL_FROM, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 })];

    TRANSITION_PEAKS.forEach(function (p) {
      keys.push(toGlobalKey(p - 1.5, { x: 0, y: 170, scale: 0.65, rotate: -18, opacity: 0 }));
      keys.push(toGlobalKey(p - 0.6, { x: 0, y: 34, scale: 0.92, rotate: -4, opacity: 0.88 }));
      keys.push(toGlobalKey(p + 0.05, { x: 0, y: 0, scale: 1.04, rotate: 10, opacity: 1 }));
      keys.push(toGlobalKey(p + 0.85, { x: 0, y: -58, scale: 1.14, rotate: 24, opacity: 0.72 }));
      keys.push(toGlobalKey(p + 1.75, { x: 0, y: -165, scale: 1.26, rotate: 40, opacity: 0 }));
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

  BT.SCENE_BLOCKS = [
    /* ======================================================================
       BABAK 1 (0% - 20.5%): TERAS RUMAH BAPANG & ONDEL-ONDEL
       ====================================================================== */
    {
      id: "act1-group",
      name: "Babak 1: Rumah Bapang",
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
          asset: "skyBetawi",
          zIndex: 1,
          cls: "bt-asal-50-75",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.1 }, 16) }
        },
        {
          id: "a1-horizon",
          asset: "cityHorizon",
          zIndex: 2,
          cls: "bt-asal-50-100",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1, opacity: 0.62 }, { scale: 1.12, opacity: 0.62 }, 16) }
        },
        {
          id: "a1-cloud-l",
          asset: "cloudLeft",
          zIndex: 2,
          cls: "bt-asal-0-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-cloud-r",
          asset: "cloudRight",
          zIndex: 2,
          cls: "bt-asal-100-60",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 34, scale: 1.14 }, 14) }
        },
        {
          id: "a1-porch",
          asset: "rumahBapang",
          zIndex: 4,
          cls: "bt-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 16) }
        },
        {
          id: "a1-couple",
          asset: "coupleBetawiWelcome",
          zIndex: 6,
          cls: "bt-napas bt-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ y: 0, scale: 1 }, { y: 12, scale: 1.24 }, 16) }
        },
        {
          id: "a1-gigi-balang",
          asset: "gigiBalangFrame",
          zIndex: 7,
          cls: "bt-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.7 }, 22, "inOutQuad") }
        },
        /* Sepasang Ondel-Ondel tersibak keluar kiri & kanan */
        {
          id: "a1-ondel-l",
          asset: "ondelLeft",
          zIndex: 8,
          cls: "bt-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: -105, y: 16, scale: 1.55 }, 18) }
        },
        {
          id: "a1-ondel-r",
          asset: "ondelRight",
          zIndex: 8,
          cls: "bt-asal-50-90",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, y: 0, scale: 1 }, { x: 105, y: 16, scale: 1.55 }, 18) }
        },
        {
          id: "a1-kembang-l",
          asset: "kembangKelapaLeft",
          zIndex: 9,
          cls: "bt-ayun-atas bt-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-kembang-r",
          asset: "kembangKelapaRight",
          zIndex: 9,
          cls: "bt-ayun-atas bt-ayun-b bt-asal-50-55",
          tl: { on: true, from: 0, to: 20.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 94, scale: 1.32 }, 16) }
        },
        {
          id: "a1-elang-1",
          asset: "elangBondol",
          zIndex: 10,
          cls: "bt-kepak",
          box: { left: -90, top: 200, width: 78, height: 42 },
          tl: { on: true, from: 1.5, to: 18, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -6 }, { x: 520, y: -74, rotate: 4 }, 16, "linear") }
        },
        {
          id: "a1-elang-2",
          asset: "elangBondol",
          zIndex: 10,
          cls: "bt-kepak",
          box: { left: -130, top: 242, width: 60, height: 34 },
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
      cls: "bt-kabut",
      box: { left: 26, top: 64, width: 338, height: 206 },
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
        '<div class="bt-text-panel" style="top: 82px;">' +
          '<p class="bt-eyebrow">The Wedding Of</p>' +
          '<h2 class="bt-display" style="font-size:42px;">Dimas &amp; Lestari</h2>' +
          '<p class="bt-quote-sm" style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;margin-top:8px;">Sebuah Kisah di Tanah Betawi</p>' +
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
       BABAK 2 (19.8% - 42.5%): PALANG PINTU & PEMBAWA ROTI BUAYA
       ====================================================================== */
    {
      id: "act2-group",
      name: "Babak 2: Palang Pintu",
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
          id: "a2-porch",
          asset: "palangPintuPorch",
          zIndex: 1,
          cls: "bt-asal-50-75",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 20) }
        },
        {
          id: "a2-kembang-l",
          asset: "kembangKelapaLeft",
          zIndex: 5,
          cls: "bt-ayun-atas",
          tl: { on: true, from: 19.8, to: 42.2, clip: true, keys: bakeCurve({ x: -14, scale: 0.96 }, { x: -64, scale: 1.24 }, 16) }
        },
        {
          id: "a2-kembang-r",
          asset: "kembangKelapaRight",
          zIndex: 5,
          cls: "bt-ayun-atas bt-ayun-b",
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
      box: { left: 143, top: 530, width: 104, height: 162 },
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
          cls: "bt-langkah",
          zIndex: 1,
          children: [
            { id: "a2-w0", asset: "rotiBuayaWalk0", cls: "bt-fr bt-fr0 bt-fr-walk-0", zIndex: 1 },
            { id: "a2-w1", asset: "rotiBuayaWalk1", cls: "bt-fr bt-fr-walk-1", zIndex: 2 }
          ]
        }
      ]
    },
    {
      id: "a2-kabut",
      zIndex: 19,
      cls: "bt-kabut",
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
      id: "a2-pantun",
      zIndex: 30,
      html:
        '<div class="bt-text-panel bt-text-panel--top">' +
          '<p class="bt-eyebrow">Assalamu’alaikum Wr. Wb.</p>' +
          '<p class="bt-quote">“Beli melati di Pasar Baru, dibawa pulang ke Condet Raya. Dua hati kini bersatu, mohon restu hadirin semua.”</p>' +
          '<p class="bt-quote-sm">Dengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i menghadiri resepsi pernikahan kami.</p>' +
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
       BABAK 3 (41.8% - 62.5%): PELAMINAN BETAWI & PROFIL MEMPELAI
       ====================================================================== */
    {
      id: "act3-group",
      name: "Babak 3: Pelaminan & Mempelai",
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
          asset: "skyBetawi",
          zIndex: 1,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.08 }, 14) }
        },
        {
          id: "a3-pelaminan",
          asset: "pelaminanFrame",
          zIndex: 4,
          cls: "bt-asal-50-55",
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 1 }, { scale: 1.18 }, 18) }
        },
        {
          id: "a3-couple",
          asset: "coupleBetawiWelcome",
          zIndex: 6,
          cls: "bt-napas",
          box: { left: 0, top: -186, width: 390, height: 844 },
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ scale: 0.72, opacity: 0.96 }, { scale: 0.84, opacity: 1 }, 16) }
        },
        {
          id: "a3-manggar-l",
          asset: "manggarSideLeft",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: -115, scale: 1.32 }, 16) }
        },
        {
          id: "a3-manggar-r",
          asset: "manggarSideRight",
          zIndex: 11,
          tl: { on: true, from: 41.8, to: 62.2, clip: true, keys: bakeCurve({ x: 0, scale: 1 }, { x: 115, scale: 1.32 }, 16) }
        }
      ]
    },
    {
      id: "a3-kabut",
      zIndex: 19,
      cls: "bt-kabut",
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
        '<div class="bt-text-panel bt-text-panel--lower">' +
          '<div class="bt-couple-card">' +
            '<div>' +
              '<p class="bt-eyebrow">Putra Pertama</p>' +
              '<h3 class="bt-person-name">Muhammad Dimas Pratama</h3>' +
              '<p class="bt-person-parents">Putra Bapak H. Ahmad Fauzi &amp; Ibu Hj. Nurhayati</p>' +
            '</div>' +
            '<div class="bt-divider"></div>' +
            '<div>' +
              '<p class="bt-eyebrow">Putri Kedua</p>' +
              '<h3 class="bt-person-name">Siti Lestari Putri</h3>' +
              '<p class="bt-person-parents">Putri Bapak H. Darmawan &amp; Ibu Hj. Aminah</p>' +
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
       BABAK 4 (61.8% - 82.5%): SETU BABAKAN & HARI BAHAGIA
       ====================================================================== */
    {
      id: "act4-group",
      name: "Babak 4: Setu Babakan",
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
          id: "a4-lake",
          asset: "setuBabakanLake",
          zIndex: 2,
          cls: "bt-asal-50-75",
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
    /* 4 bunga Melati jatuh diagonal */
    {
      id: "a4-melati-1",
      asset: "melatiBlossom",
      zIndex: 28,
      box: { left: 48, top: -40, width: 24, height: 24 },
      tl: { on: true, from: 63.0, to: 73.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -20, opacity: 0.92 }, { x: 145, y: 820, rotate: 220, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-2",
      asset: "melatiBlossom",
      zIndex: 28,
      box: { left: 196, top: -40, width: 20, height: 20 },
      tl: { on: true, from: 65.5, to: 76.0, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 15, opacity: 0.9 }, { x: -115, y: 820, rotate: -210, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-3",
      asset: "melatiBlossom",
      zIndex: 28,
      box: { left: 312, top: -40, width: 26, height: 26 },
      tl: { on: true, from: 68.0, to: 78.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: 0, opacity: 0.94 }, { x: -165, y: 840, rotate: 260, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-melati-4",
      asset: "melatiBlossom",
      zIndex: 28,
      box: { left: 122, top: -40, width: 22, height: 22 },
      tl: { on: true, from: 70.5, to: 80.5, clip: true, keys: bakeCurve({ x: 0, y: 0, rotate: -30, opacity: 0.88 }, { x: 125, y: 820, rotate: 190, opacity: 0 }, 16, "linear") }
    },
    {
      id: "a4-kabut",
      zIndex: 19,
      cls: "bt-kabut",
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
        '<div class="bt-text-panel" style="top: 78px;">' +
          '<span class="bt-date-badge">Save The Date</span>' +
          '<h3 class="bt-display" style="font-size:35px;">Minggu, 14 Nov 2027</h3>' +
          '<p class="bt-quote-sm" style="margin-top:10px;">' +
            '<strong>Akad Nikah:</strong> 08.30 WIB<br>' +
            '<strong>Palang Pintu &amp; Resepsi:</strong> 11.00 – 15.00 WIB<br>' +
            'Pendopo Setu Babakan, Jakarta Selatan' +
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
          asset: "closingBetawi",
          zIndex: 1,
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ scale: 1.12 }, { scale: 1 }, 14) }
        },
        {
          id: "a5-kembang-l",
          asset: "kembangKelapaLeft",
          zIndex: 5,
          cls: "bt-ayun-atas",
          tl: { on: true, from: 82.0, to: 100, clip: false, keys: bakeCurve({ x: -30, y: -10, scale: 0.9 }, { x: 0, y: 0, scale: 0.92 }, 12) }
        },
        {
          id: "a5-kembang-r",
          asset: "kembangKelapaRight",
          zIndex: 5,
          cls: "bt-ayun-atas bt-ayun-b",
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
        { id: "a5-c0", asset: "coupleBetawiBow0", cls: "bt-fr bt-fr0 bt-fr-bow-0", zIndex: 1 },
        { id: "a5-c1", asset: "coupleBetawiBow1", cls: "bt-fr bt-fr-bow-1", zIndex: 2 }
      ]
    },
    {
      id: "a5-kabut",
      zIndex: 19,
      cls: "bt-kabut-bawah",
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
        '<div class="bt-menu-panel">' +
          '<p class="bt-eyebrow">Wassalamu’alaikum Wr. Wb.</p>' +
          '<h3 class="bt-display" style="font-size:33px;">Dimas &amp; Lestari</h3>' +
          '<p class="bt-quote-sm" style="margin-top:2px;">Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu.</p>' +
          '<div class="bt-menu-grid">' +
            '<button type="button" class="bt-menu-btn" data-modal="acara">Detail Acara</button>' +
            '<button type="button" class="bt-menu-btn" data-modal="rsvp">Konfirmasi RSVP</button>' +
            '<button type="button" class="bt-menu-btn" data-modal="ucapan">Doa &amp; Ucapan</button>' +
            '<button type="button" class="bt-menu-btn" data-modal="galeri">Galeri</button>' +
            '<button type="button" class="bt-menu-btn bt-menu-btn--wide" data-modal="kasih">Kirim Tanda Kasih</button>' +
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
      id: "tr-jalusi-right",
      asset: "jalusiRight",
      zIndex: 60,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildDoorKeys("right") }
    },
    {
      id: "tr-jalusi-left",
      asset: "jalusiLeft",
      zIndex: 61,
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildDoorKeys("left") }
    },
    {
      id: "tr-bintang",
      asset: "bintangBetawi",
      zIndex: 62,
      box: { left: 75, top: 302, width: 240, height: 240 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildStarKeys() }
    },
    {
      id: "tr-melati-1",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-175, -240, -140) }
    },
    {
      id: "tr-melati-2",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(180, -210, 160) }
    },
    {
      id: "tr-melati-3",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 22, height: 22 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-190, 90, -190) }
    },
    {
      id: "tr-melati-4",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 24, height: 24 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(190, 130, 180) }
    },
    {
      id: "tr-melati-5",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 18, height: 18 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(-85, -310, 120) }
    },
    {
      id: "tr-melati-6",
      asset: "melatiBlossom",
      zIndex: 63,
      box: { left: 183, top: 408, width: 20, height: 20 },
      tl: { on: true, from: GLOBAL_FROM, to: GLOBAL_TO, clip: true, keys: buildBlossomBurstKeys(95, 290, -150) }
    }
  ];

  BT.INITIAL_WISHES = [
    { name: "Bang Rohman & Mpok Siti", text: "Selamat menempuh hidup baru Dimas & Lestari! Langgeng terus sampai kakek nenek." },
    { name: "Keluarga Condet", text: "Barakallahu lakuma, semoga menjadi keluarga sakinah mawaddah warahmah." }
  ];
})(window);
