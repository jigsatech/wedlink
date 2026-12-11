/* ============================================================================
   Lentera Senja Kyoto (Sakura Kertas) - Layered Papercut SVG Assets
   Setiap aset memakai viewBox 390x844 (atau proporsional) dan CSS variables
   (--sk-*) agar otomatis berubah warna saat tema diganti (Senja Sakura <-> Malam Indigo).

   TIPS REKOMENDASI:
   Jika Anda ingin mengganti aset vektor ini dengan gambar PNG/WebP hasil desain
   Illustrator/Photoshop, cukup ganti isi string di bawah menjadi:
   `<img src="assets/nama-layer.webp" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`
   ============================================================================ */
(function (global) {
  "use strict";

  var SK = (global.SK = global.SK || {});

  function svgWrap(inner, vb) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
      (vb || "0 0 390 844") +
      '" preserveAspectRatio="xMidYMid slice">' +
      inner +
      "</svg>"
    );
  }

  function svgFit(inner, vb) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
      (vb || "0 0 390 844") +
      '" preserveAspectRatio="xMidYMid meet">' +
      inner +
      "</svg>"
    );
  }

  SK.ASSETS = {
    /* 1. Latar Kertas Washi + Langit + Lingkaran Matahari/Bulan */
    skyPaper: svgWrap(
      '<defs>' +
        '<linearGradient id="skSkyGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="var(--sk-sky-top)"/>' +
          '<stop offset="65%" stop-color="var(--sk-sky-bot)"/>' +
          '<stop offset="100%" stop-color="var(--sk-bg)"/>' +
        '</linearGradient>' +
        '<radialGradient id="skSunGlow" cx="50%" cy="32%" r="42%">' +
          '<stop offset="0%" stop-color="var(--sk-sun)" stop-opacity="0.95"/>' +
          '<stop offset="55%" stop-color="var(--sk-sun)" stop-opacity="0.28"/>' +
          '<stop offset="100%" stop-color="var(--sk-sun)" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="390" height="844" fill="url(#skSkyGrad)"/>' +
      '<rect width="390" height="844" fill="url(#skSunGlow)"/>' +
      '<circle cx="195" cy="250" r="88" fill="var(--sk-sun)" opacity="0.88"/>' +
      '<circle cx="195" cy="250" r="106" fill="none" stroke="var(--sk-gold)" stroke-opacity="0.28" stroke-width="1"/>' +
      /* Tekstur serat kertas halus */
      '<path d="M0 130 Q95 122 195 132 T390 128 M0 420 Q120 412 240 424 T390 418 M0 690 Q110 684 220 694 T390 688" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>'
    ),

    /* 2. Gunung Fuji berlapis kertas */
    mountFuji: svgWrap(
      '<path d="M-20 580 L118 358 Q154 304 195 304 Q236 304 272 358 L410 580 Z" fill="#000" opacity="0.06" transform="translate(0,6)"/>' +
      '<path d="M-20 580 L118 358 Q154 304 195 304 Q236 304 272 358 L410 580 Z" fill="var(--sk-mountain)"/>' +
      '<path d="M152 315 Q195 300 238 315 L264 352 Q242 344 225 358 Q208 345 195 362 Q180 344 162 356 Q144 342 126 350 Z" fill="var(--sk-mountain-snow)"/>'
    ),

    /* 3. Awan Jepang (Kumo) Kiri & Kanan */
    cloudLeft: svgWrap(
      '<g fill="var(--sk-mountain-snow)" opacity="0.72">' +
        '<path d="M-20 200 H138 C154 200 162 184 148 176 C136 170 116 176 106 176 H60 C46 176 42 162 56 156 H112 C122 156 122 142 110 142 H-20 Z"/>' +
        '<path d="M-10 318 H92 C104 318 108 304 94 300 H26 C14 300 14 288 28 286 H68 C78 286 78 274 66 274 H-10 Z" opacity="0.65"/>' +
      '</g>'
    ),

    cloudRight: svgWrap(
      '<g fill="var(--sk-mountain-snow)" opacity="0.72">' +
        '<path d="M410 226 H252 C236 226 228 210 242 202 C254 196 274 202 284 202 H330 C344 202 348 188 334 182 H278 C268 182 268 168 280 168 H410 Z"/>' +
        '<path d="M405 344 H302 C290 344 286 330 300 326 H364 C376 326 376 314 362 312 H324 C314 312 314 300 326 300 H405 Z" opacity="0.65"/>' +
      '</g>'
    ),

    /* 4. Perbukitan Cedar + Siluet Pagoda Kyoto di kejauhan */
    hillsAndPagoda: svgWrap(
      /* Bukit jauh + Pagoda */
      '<path d="M-10 595 Q85 495 190 530 Q300 562 400 500 L400 844 L-10 844 Z" fill="var(--sk-hill-far)"/>' +
      /* Pagoda 5 tingkat di sisi kiri */
      '<g transform="translate(56, 408) scale(0.75)" fill="var(--sk-wood)" opacity="0.82">' +
        '<rect x="33" y="0" width="4" height="24" rx="2"/>' +
        '<path d="M16 26 Q35 20 54 26 L48 34 H22 Z"/>' +
        '<rect x="22" y="34" width="26" height="12"/>' +
        '<path d="M12 46 Q35 39 58 46 L51 55 H19 Z"/>' +
        '<rect x="20" y="55" width="30" height="14"/>' +
        '<path d="M8 69 Q35 61 62 69 L54 78 H16 Z"/>' +
        '<rect x="18" y="78" width="34" height="16"/>' +
        '<path d="M4 94 Q35 85 66 94 L57 104 H13 Z"/>' +
        '<rect x="16" y="104" width="38" height="28"/>' +
      '</g>' +
      /* Bukit tengah */
      '<path d="M-10 618 Q105 568 205 604 Q312 638 400 578 L400 844 L-10 844 Z" fill="var(--sk-hill-mid)"/>' +
      /* Lantai tangga batu menuju gerbang */
      '<path d="M122 632 H268 L322 844 H68 Z" fill="var(--sk-bg-deep)" opacity="0.85"/>' +
      '<path d="M132 668 H258 M120 708 H270 M106 752 H284 M90 798 H300" stroke="var(--sk-accent)" stroke-opacity="0.35" stroke-width="2"/>'
    ),

    /* 5. Gerbang Torii Utama (dibuat tinggi agar kamera zoom menembus rongga tengahnya) */
    toriiGate: svgWrap(
      '<g>' +
        /* Bayangan papercut */
        '<g fill="#000" opacity="0.14" transform="translate(0,7)">' +
          '<path d="M36 300 Q195 322 354 300 L344 326 Q195 344 46 326 Z"/>' +
          '<rect x="64" y="352" width="262" height="18" rx="4"/>' +
          '<rect x="108" y="320" width="22" height="340" rx="4"/>' +
          '<rect x="260" y="320" width="22" height="340" rx="4"/>' +
        '</g>' +
        /* Pilar Torii */
        '<rect x="108" y="316" width="22" height="342" rx="3" fill="var(--sk-torii)"/>' +
        '<rect x="260" y="316" width="22" height="342" rx="3" fill="var(--sk-torii)"/>' +
        /* Alas batu pilar */
        '<rect x="102" y="644" width="34" height="20" rx="3" fill="var(--sk-wood)"/>' +
        '<rect x="254" y="644" width="34" height="20" rx="3" fill="var(--sk-wood)"/>' +
        /* Palang bawah (Nuki) */
        '<rect x="64" y="352" width="262" height="17" rx="3" fill="var(--sk-torii)"/>' +
        /* Palang atas melengkung (Kasagi) */
        '<path d="M36 298 Q195 322 354 298 L344 324 Q195 344 46 324 Z" fill="var(--sk-torii)"/>' +
        '<path d="M32 292 Q195 316 358 292 L354 302 Q195 326 36 302 Z" fill="var(--sk-torii-dark)"/>' +
        /* Papan nama di tengah Torii */
        '<rect x="181" y="321" width="28" height="44" rx="2" fill="var(--sk-wood)" stroke="var(--sk-gold)" stroke-width="1.5"/>' +
        '<line x1="195" y1="330" x2="195" y2="356" stroke="var(--sk-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
      '</g>'
    ),

    /* 6. Lentera Gantung Chochin (Kiri & Kanan, berayun via CSS .sk-ayun-atas) */
    lanternLeft: svgWrap(
      '<g>' +
        '<line x1="78" y1="0" x2="78" y2="128" stroke="var(--sk-wood)" stroke-width="2"/>' +
        '<circle cx="78" cy="170" r="44" fill="var(--sk-lantern-glow)" opacity="0.28"/>' +
        '<rect x="66" y="124" width="24" height="7" rx="2" fill="var(--sk-wood)"/>' +
        '<ellipse cx="78" cy="170" rx="23" ry="39" fill="var(--sk-lantern)" stroke="var(--sk-torii-dark)" stroke-width="1.4"/>' +
        '<ellipse cx="78" cy="170" rx="14" ry="28" fill="var(--sk-lantern-glow)" opacity="0.45"/>' +
        '<path d="M56 154 H100 M55 170 H101 M56 186 H100" stroke="var(--sk-torii-dark)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<rect x="66" y="207" width="24" height="7" rx="2" fill="var(--sk-wood)"/>' +
        '<line x1="78" y1="214" x2="78" y2="240" stroke="var(--sk-gold)" stroke-width="2"/>' +
      '</g>'
    ),

    lanternRight: svgWrap(
      '<g>' +
        '<line x1="312" y1="0" x2="312" y2="146" stroke="var(--sk-wood)" stroke-width="2"/>' +
        '<circle cx="312" cy="188" r="44" fill="var(--sk-lantern-glow)" opacity="0.28"/>' +
        '<rect x="300" y="142" width="24" height="7" rx="2" fill="var(--sk-wood)"/>' +
        '<ellipse cx="312" cy="188" rx="23" ry="39" fill="var(--sk-lantern)" stroke="var(--sk-torii-dark)" stroke-width="1.4"/>' +
        '<ellipse cx="312" cy="188" rx="14" ry="28" fill="var(--sk-lantern-glow)" opacity="0.45"/>' +
        '<path d="M290 172 H334 M289 188 H335 M290 204 H334" stroke="var(--sk-torii-dark)" stroke-opacity="0.45" stroke-width="1"/>' +
        '<rect x="300" y="225" width="24" height="7" rx="2" fill="var(--sk-wood)"/>' +
        '<line x1="312" y1="232" x2="312" y2="258" stroke="var(--sk-gold)" stroke-width="2"/>' +
      '</g>'
    ),

    /* 7. Pasangan Menyambut (Babak 1, beranimasi napas .sk-napas) */
    coupleWelcome: svgWrap(
      '<g>' +
        /* Bayangan bawah kaki */
        '<ellipse cx="195" cy="642" rx="46" ry="8" fill="#000" opacity="0.16"/>' +
        /* Pengantin Pria (kiri) */
        '<path d="M164 532 C152 538 148 564 148 638 H186 L184 532 Z" fill="var(--sk-wood)"/>' +
        '<path d="M166 532 L175 552 L182 532 Z" fill="#fff" opacity="0.88"/>' +
        '<circle cx="172" cy="516" r="11" fill="var(--sk-wood)"/>' +
        /* Pengantin Wanita (kanan) */
        '<path d="M204 534 C194 542 191 572 190 640 H232 C228 574 224 542 214 534 Z" fill="var(--sk-torii)"/>' +
        '<rect x="197" y="566" width="26" height="14" rx="2" fill="var(--sk-gold-bright)"/>' +
        '<circle cx="209" cy="519" r="10.5" fill="var(--sk-wood)"/>' +
        '<circle cx="218" cy="513" r="4" fill="var(--sk-sakura-light)"/>' +
      '</g>'
    ),

    /* 8. Bangau Origami/Papercut (Babak 1, mengepak .sk-kepak) */
    crane: svgFit(
      '<g fill="var(--sk-mountain-snow)" stroke="var(--sk-accent)" stroke-width="1">' +
        '<path d="M8 32 Q28 18 52 28 Q68 12 88 8 Q74 24 62 32 Q76 36 86 42 Q64 40 50 38 Q30 48 16 38 Z"/>' +
        '<path d="M36 27 Q44 6 58 2 Q52 18 48 29 Z" fill="var(--sk-sakura-light)"/>' +
      '</g>',
      "0 0 96 52"
    ),

    /* 9. Bingkai Ranting Sakura Depan (4 sudut untuk sibakan 2.5D foreground) */
    sakuraTopLeft: svgWrap(
      '<g>' +
        '<path d="M-20 42 Q68 62 128 118 Q166 154 202 146" fill="none" stroke="var(--sk-wood)" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M46 66 Q88 32 138 38" fill="none" stroke="var(--sk-wood)" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="24" cy="48" r="36" fill="var(--sk-sakura-deep)" opacity="0.92"/>' +
        '<circle cx="76" cy="42" r="28" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="116" cy="96" r="30" fill="var(--sk-sakura-light)"/>' +
        '<circle cx="154" cy="134" r="22" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="48" cy="104" r="24" fill="var(--sk-sakura-light)"/>' +
        '<circle cx="192" cy="144" r="14" fill="var(--sk-sakura-light)"/>' +
      '</g>'
    ),

    sakuraTopRight: svgWrap(
      '<g>' +
        '<path d="M410 56 Q312 72 254 128 Q214 162 182 152" fill="none" stroke="var(--sk-wood)" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M332 76 Q296 34 246 42" fill="none" stroke="var(--sk-wood)" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="362" cy="60" r="38" fill="var(--sk-sakura-deep)" opacity="0.92"/>' +
        '<circle cx="308" cy="48" r="26" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="268" cy="108" r="30" fill="var(--sk-sakura-light)"/>' +
        '<circle cx="222" cy="144" r="20" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="342" cy="122" r="24" fill="var(--sk-sakura-light)"/>' +
      '</g>'
    ),

    sakuraBottomLeft: svgWrap(
      '<g>' +
        '<path d="M-24 670 Q92 678 158 756 Q182 786 192 856 L-24 856 Z" fill="var(--sk-hill-mid)"/>' +
        '<circle cx="16" cy="708" r="46" fill="var(--sk-sakura-deep)"/>' +
        '<circle cx="76" cy="740" r="38" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="136" cy="788" r="34" fill="var(--sk-sakura-light)"/>' +
        '<circle cx="42" cy="804" r="44" fill="var(--sk-sakura-mid)"/>' +
      '</g>'
    ),

    sakuraBottomRight: svgWrap(
      '<g>' +
        '<path d="M414 672 Q298 682 232 760 Q206 792 198 856 L414 856 Z" fill="var(--sk-hill-mid)"/>' +
        '<circle cx="372" cy="708" r="46" fill="var(--sk-sakura-deep)"/>' +
        '<circle cx="312" cy="744" r="38" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="254" cy="792" r="34" fill="var(--sk-sakura-light)"/>' +
        '<circle cx="344" cy="806" r="44" fill="var(--sk-sakura-mid)"/>' +
      '</g>'
    ),

    /* 10. Babak 2: Paviliun Taman Lentera */
    gardenPavilion: svgWrap(
      '<rect width="390" height="844" fill="var(--sk-bg)"/>' +
      '<circle cx="195" cy="220" r="130" fill="var(--sk-sun)" opacity="0.35"/>' +
      '<path d="M-10 610 Q110 562 205 588 Q305 616 400 572 L400 844 L-10 844 Z" fill="var(--sk-hill-far)" opacity="0.65"/>' +
      /* Paviliun kayu Kyoto */
      '<g transform="translate(46, 360)">' +
        '<path d="M-10 80 Q149 22 308 80 L282 104 Q149 62 16 104 Z" fill="var(--sk-wood)"/>' +
        '<path d="M24 102 H274 L260 120 H38 Z" fill="var(--sk-torii-dark)"/>' +
        '<rect x="48" y="120" width="12" height="148" fill="var(--sk-wood)"/>' +
        '<rect x="238" y="120" width="12" height="148" fill="var(--sk-wood)"/>' +
        '<rect x="60" y="126" width="178" height="126" fill="var(--sk-shoji-paper)" opacity="0.82"/>' +
        '<path d="M119 126 V252 M179 126 V252 M60 168 H238 M60 210 H238" stroke="var(--sk-shoji-wood)" stroke-opacity="0.4" stroke-width="2"/>' +
        '<rect x="24" y="256" width="250" height="16" rx="3" fill="var(--sk-wood)"/>' +
      '</g>' +
      /* Lentera batu (Toro) */
      '<g transform="translate(294, 548)" fill="var(--sk-mountain)">' +
        '<path d="M2 24 L26 6 L50 24 Z"/>' +
        '<rect x="12" y="24" width="28" height="22" fill="var(--sk-lantern-glow)"/>' +
        '<rect x="10" y="46" width="32" height="7"/>' +
        '<rect x="20" y="53" width="12" height="44"/>' +
        '<rect x="10" y="97" width="32" height="10" rx="2"/>' +
      '</g>' +
      '<path d="M-10 662 Q195 636 400 662 L400 844 L-10 844 Z" fill="var(--sk-hill-mid)"/>'
    ),

    /* 11. Sprite 2-Frame Pembawa Lentera Berjalan (langkah kiri/kanan bergantian) */
    walkerFrame0: svgFit(
      '<g>' +
        '<ellipse cx="45" cy="144" rx="22" ry="5" fill="#000" opacity="0.16"/>' +
        /* Tongkat & lentera */
        '<path d="M58 58 L78 52" stroke="var(--sk-wood)" stroke-width="2.5"/>' +
        '<ellipse cx="78" cy="68" rx="9" ry="12" fill="var(--sk-lantern)"/>' +
        '<circle cx="78" cy="68" r="16" fill="var(--sk-lantern-glow)" opacity="0.35"/>' +
        /* Kaki langkah A */
        '<path d="M36 112 L26 140 M48 112 L58 140" stroke="var(--sk-wood)" stroke-width="6" stroke-linecap="round"/>' +
        /* Kimono */
        '<path d="M30 46 Q44 42 56 48 L60 116 H26 Z" fill="var(--sk-torii-dark)"/>' +
        '<path d="M46 56 L62 66 L54 78 L42 68 Z" fill="var(--sk-torii)"/>' +
        '<circle cx="43" cy="28" r="11" fill="var(--sk-wood)"/>' +
      '</g>',
      "0 0 98 152"
    ),

    walkerFrame1: svgFit(
      '<g>' +
        '<ellipse cx="45" cy="144" rx="20" ry="5" fill="#000" opacity="0.16"/>' +
        /* Tongkat & lentera sedikit terangkat */
        '<path d="M58 56 L78 48" stroke="var(--sk-wood)" stroke-width="2.5"/>' +
        '<ellipse cx="78" cy="64" rx="9" ry="12" fill="var(--sk-lantern)"/>' +
        '<circle cx="78" cy="64" r="16" fill="var(--sk-lantern-glow)" opacity="0.45"/>' +
        /* Kaki langkah B (merapat) */
        '<path d="M40 112 L38 140 M47 112 L49 140" stroke="var(--sk-wood)" stroke-width="6" stroke-linecap="round"/>' +
        /* Kimono */
        '<path d="M30 45 Q44 41 56 47 L58 115 H28 Z" fill="var(--sk-torii-dark)"/>' +
        '<path d="M46 54 L62 62 L54 74 L42 66 Z" fill="var(--sk-torii)"/>' +
        '<circle cx="43" cy="27" r="11" fill="var(--sk-wood)"/>' +
      '</g>',
      "0 0 98 152"
    ),

    /* 12. Babak 3: Bingkai Jendela Bundar Marumado + Bonsai */
    marumadoFrame: svgWrap(
      '<defs>' +
        '<mask id="skMaruMask">' +
          '<rect width="390" height="844" fill="#fff"/>' +
          '<circle cx="195" cy="316" r="144" fill="#000"/>' +
        '</mask>' +
      '</defs>' +
      /* Latar dalam terlihat melalui jendela bulat */
      '<circle cx="195" cy="316" r="144" fill="var(--sk-sky-top)" opacity="0.45"/>' +
      '<path d="M50 388 L140 282 Q195 232 250 282 L340 388 Z" fill="var(--sk-mountain)" opacity="0.72"/>' +
      '<path d="M168 258 Q195 244 222 258 L234 276 Q195 266 156 276 Z" fill="var(--sk-mountain-snow)"/>' +
      /* Dinding ruangan dengan lubang bulat */
      '<rect width="390" height="844" fill="var(--sk-bg-deep)" mask="url(#skMaruMask)" opacity="0.92"/>' +
      /* Bingkai kayu bulat & kisi bambu */
      '<circle cx="195" cy="316" r="144" fill="none" stroke="var(--sk-wood)" stroke-width="10"/>' +
      '<circle cx="195" cy="316" r="151" fill="none" stroke="var(--sk-gold)" stroke-width="1.5" opacity="0.7"/>' +
      '<line x1="120" y1="194" x2="120" y2="438" stroke="var(--sk-wood)" stroke-opacity="0.32" stroke-width="3"/>' +
      '<line x1="270" y1="194" x2="270" y2="438" stroke="var(--sk-wood)" stroke-opacity="0.32" stroke-width="3"/>'
    ),

    bonsaiLeft: svgWrap(
      '<g>' +
        '<path d="M-10 844 V560 Q28 574 52 622 Q68 656 84 844 Z" fill="var(--sk-wood)"/>' +
        '<path d="M22 652 Q68 616 112 624" fill="none" stroke="var(--sk-wood)" stroke-width="8" stroke-linecap="round"/>' +
        '<ellipse cx="96" cy="608" rx="46" ry="22" fill="var(--sk-sakura-deep)"/>' +
        '<ellipse cx="48" cy="566" rx="48" ry="24" fill="var(--sk-sakura-mid)"/>' +
      '</g>'
    ),

    bambooRight: svgWrap(
      '<g fill="var(--sk-hill-mid)">' +
        '<rect x="336" y="140" width="12" height="704" rx="4"/>' +
        '<rect x="358" y="80" width="14" height="764" rx="4" fill="var(--sk-wood)"/>' +
        '<path d="M336 270 Q296 254 274 274 Q306 286 336 278 Z" fill="var(--sk-sakura-mid)"/>' +
        '<path d="M358 390 Q306 376 284 398 Q318 408 358 398 Z" fill="var(--sk-sakura-light)"/>' +
      '</g>'
    ),

    /* 13. Babak 4: Jembatan Lengkung Taikobashi & Kolam Lentera Apung */
    bridgeAndPond: svgWrap(
      '<rect width="390" height="844" fill="var(--sk-sky-bot)"/>' +
      '<circle cx="195" cy="240" r="110" fill="var(--sk-sun)" opacity="0.55"/>' +
      '<path d="M-10 470 Q110 422 210 454 Q306 482 400 438 L400 600 L-10 600 Z" fill="var(--sk-hill-far)"/>' +
      /* Kolam air */
      '<rect x="0" y="510" width="390" height="334" fill="var(--sk-water)"/>' +
      '<path d="M36 588 H164 M210 622 H346 M66 688 H248 M142 746 H330" stroke="var(--sk-water-ripple)" stroke-width="2" stroke-linecap="round" opacity="0.72"/>' +
      /* Jembatan lengkung merah */
      '<path d="M-10 536 Q195 398 400 536 L400 568 Q195 436 -10 568 Z" fill="var(--sk-torii)"/>' +
      '<path d="M-10 502 Q195 364 400 502" fill="none" stroke="var(--sk-torii-dark)" stroke-width="8"/>' +
      '<g stroke="var(--sk-torii-dark)" stroke-width="6">' +
        '<line x1="56" y1="458" x2="56" y2="510"/>' +
        '<line x1="126" y1="428" x2="126" y2="480"/>' +
        '<line x1="195" y1="418" x2="195" y2="470"/>' +
        '<line x1="264" y1="428" x2="264" y2="480"/>' +
        '<line x1="334" y1="458" x2="334" y2="510"/>' +
      '</g>' +
      /* Lentera apung Toro Nagashi */
      '<g transform="translate(72, 646)">' +
        '<rect x="0" y="16" width="30" height="6" rx="2" fill="var(--sk-wood)"/>' +
        '<rect x="4" y="0" width="22" height="16" rx="2" fill="var(--sk-lantern-glow)" stroke="var(--sk-gold)" stroke-width="1.5"/>' +
      '</g>' +
      '<g transform="translate(278, 694)">' +
        '<rect x="0" y="16" width="30" height="6" rx="2" fill="var(--sk-wood)"/>' +
        '<rect x="4" y="0" width="22" height="16" rx="2" fill="var(--sk-lantern-glow)" stroke="var(--sk-gold)" stroke-width="1.5"/>' +
      '</g>'
    ),

    /* 14. Babak 5: Latar Taman Penutup & Pasangan Membungkuk 2-Frame */
    closingGarden: svgWrap(
      '<rect width="390" height="844" fill="var(--sk-bg)"/>' +
      '<circle cx="195" cy="192" r="96" fill="var(--sk-sun)" opacity="0.65"/>' +
      '<path d="M-10 540 Q100 492 195 524 Q292 554 400 502 L400 844 L-10 844 Z" fill="var(--sk-hill-far)" opacity="0.55"/>' +
      '<path d="M-10 610 Q195 574 400 610 L400 844 L-10 844 Z" fill="var(--sk-bg-deep)"/>'
    ),

    coupleClose0: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        '<path d="M36 68 C22 76 18 106 18 172 H64 L60 68 Z" fill="var(--sk-wood)"/>' +
        '<circle cx="44" cy="48" r="13" fill="var(--sk-wood)"/>' +
        '<path d="M88 70 C76 78 72 110 72 172 H122 C118 110 114 78 102 70 Z" fill="var(--sk-torii)"/>' +
        '<rect x="79" y="106" width="32" height="16" rx="2" fill="var(--sk-gold-bright)"/>' +
        '<circle cx="96" cy="52" r="12.5" fill="var(--sk-wood)"/>' +
        '<circle cx="107" cy="45" r="4.5" fill="var(--sk-sakura-light)"/>' +
      '</g>',
      "0 0 150 188"
    ),

    coupleClose1: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        /* Pose membungkuk tipis (Ojigi) untuk frame 1 */
        '<g transform="rotate(4 44 165)">' +
          '<path d="M36 68 C22 76 18 106 18 172 H64 L60 68 Z" fill="var(--sk-wood)"/>' +
          '<circle cx="44" cy="48" r="13" fill="var(--sk-wood)"/>' +
        '</g>' +
        '<g transform="rotate(-4 96 165)">' +
          '<path d="M88 70 C76 78 72 110 72 172 H122 C118 110 114 78 102 70 Z" fill="var(--sk-torii)"/>' +
          '<rect x="79" y="106" width="32" height="16" rx="2" fill="var(--sk-gold-bright)"/>' +
          '<circle cx="96" cy="52" r="12.5" fill="var(--sk-wood)"/>' +
          '<circle cx="107" cy="45" r="4.5" fill="var(--sk-sakura-light)"/>' +
        '</g>' +
      '</g>',
      "0 0 150 188"
    ),

    /* 15. Transisi Global Daur Ulang (z=60..63): Pintu Shoji Kiri & Kanan + Kipas Sensu + Kelopak Sakura */
    shojiLeft: svgWrap(
      '<g>' +
        '<rect x="-24" y="-20" width="224" height="884" fill="var(--sk-shoji-paper)"/>' +
        '<rect x="-24" y="-20" width="224" height="884" fill="none" stroke="var(--sk-shoji-wood)" stroke-width="14"/>' +
        '<path d="M36 0 V844 M96 0 V844 M156 0 V844 M0 140 H196 M0 280 H196 M0 420 H196 M0 560 H196 M0 700 H196" stroke="var(--sk-shoji-wood)" stroke-width="5"/>' +
        '<rect x="182" y="388" width="8" height="68" rx="3" fill="var(--sk-gold)"/>' +
      '</g>'
    ),

    shojiRight: svgWrap(
      '<g>' +
        '<rect x="190" y="-20" width="224" height="884" fill="var(--sk-shoji-paper)"/>' +
        '<rect x="190" y="-20" width="224" height="884" fill="none" stroke="var(--sk-shoji-wood)" stroke-width="14"/>' +
        '<path d="M234 0 V844 M294 0 V844 M354 0 V844 M194 140 H390 M194 280 H390 M194 420 H390 M194 560 H390 M194 700 H390" stroke="var(--sk-shoji-wood)" stroke-width="5"/>' +
        '<rect x="200" y="388" width="8" height="68" rx="3" fill="var(--sk-gold)"/>' +
      '</g>'
    ),

    sensuFan: svgFit(
      '<g>' +
        '<path d="M120 198 L16 74 A156 156 0 0 1 224 74 Z" fill="#000" opacity="0.16" transform="translate(0,6)"/>' +
        '<path d="M120 198 L16 74 A156 156 0 0 1 224 74 Z" fill="var(--sk-torii)" stroke="var(--sk-gold-bright)" stroke-width="3"/>' +
        '<path d="M120 198 L42 104 A122 122 0 0 1 198 104 Z" fill="var(--sk-gold)" opacity="0.34"/>' +
        '<g stroke="var(--sk-gold-bright)" stroke-opacity="0.6" stroke-width="1.4">' +
          '<line x1="120" y1="198" x2="42" y2="62"/>' +
          '<line x1="120" y1="198" x2="78" y2="45"/>' +
          '<line x1="120" y1="198" x2="120" y2="38"/>' +
          '<line x1="120" y1="198" x2="162" y2="45"/>' +
          '<line x1="120" y1="198" x2="198" y2="62"/>' +
        '</g>' +
        '<circle cx="120" cy="198" r="7" fill="var(--sk-gold-bright)"/>' +
      '</g>',
      "0 0 240 220"
    ),

    petal: svgFit(
      '<path d="M18 2 C27 8 34 18 30 28 C27 34 21 36 18 32 C15 36 9 34 6 28 C2 18 9 8 18 2 Z" fill="var(--sk-sakura-mid)" stroke="var(--sk-sakura-light)" stroke-width="1"/>',
      "0 0 36 38"
    ),

    /* 16. Kartu Ilustrasi Galeri (untuk Modal Galeri agar offline & responsif tema) */
    galleryCards: [
      svgWrap(
        '<rect width="300" height="400" fill="var(--sk-sky-top)"/>' +
        '<circle cx="150" cy="145" r="72" fill="var(--sk-sun)"/>' +
        '<path d="M0 320 L92 204 Q150 156 208 204 L300 320 V400 H0 Z" fill="var(--sk-mountain)"/>' +
        '<rect x="96" y="218" width="12" height="122" fill="var(--sk-torii)"/>' +
        '<rect x="192" y="218" width="12" height="122" fill="var(--sk-torii)"/>' +
        '<path d="M62 206 Q150 220 238 206 L232 222 Q150 234 68 222 Z" fill="var(--sk-torii-dark)"/>' +
        '<circle cx="44" cy="64" r="34" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="258" cy="78" r="32" fill="var(--sk-sakura-light)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--sk-bg-deep)"/>' +
        '<circle cx="150" cy="182" r="94" fill="var(--sk-sky-top)" stroke="var(--sk-wood)" stroke-width="8"/>' +
        '<path d="M126 196 C118 202 114 232 114 274 H146 L142 196 Z" fill="var(--sk-wood)"/>' +
        '<circle cx="132" cy="180" r="10" fill="var(--sk-wood)"/>' +
        '<path d="M164 198 C154 204 152 234 152 274 H186 C184 234 180 204 170 198 Z" fill="var(--sk-torii)"/>' +
        '<circle cx="168" cy="182" r="9.5" fill="var(--sk-wood)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--sk-sky-bot)"/>' +
        '<rect y="250" width="300" height="150" fill="var(--sk-water)"/>' +
        '<path d="M-10 264 Q150 172 310 264 L310 288 Q150 198 -10 288 Z" fill="var(--sk-torii)"/>' +
        '<circle cx="88" cy="108" r="46" fill="var(--sk-sun)"/>' +
        '<rect x="74" y="314" width="24" height="18" fill="var(--sk-lantern-glow)"/>' +
        '<rect x="206" y="334" width="24" height="18" fill="var(--sk-lantern-glow)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--sk-bg)"/>' +
        '<circle cx="150" cy="130" r="64" fill="var(--sk-sun)" opacity="0.72"/>' +
        '<path d="M150 286 L62 178 A130 130 0 0 1 238 178 Z" fill="var(--sk-torii)" stroke="var(--sk-gold-bright)" stroke-width="3"/>' +
        '<circle cx="64" cy="310" r="24" fill="var(--sk-sakura-mid)"/>' +
        '<circle cx="240" cy="322" r="28" fill="var(--sk-sakura-light)"/>',
        "0 0 300 400"
      )
    ]
  };
})(window);
