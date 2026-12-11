/* ============================================================================
   Keraton Senja Jawa (Wayang & Gebyok Kertas) - Layered Papercut SVG Assets
   Seluruh ilustrasi terikat CSS variables (--jw-*) agar otomatis beradaptasi
   antara palet Sogan Keraton dan Malam Kraton.
   ============================================================================ */
(function (global) {
  "use strict";

  var JW = (global.JW = global.JW || {});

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

  /* Helper garis motif Batik Parang diagonal */
  function parangStripes(x0, x1) {
    var s = "";
    for (var y = -120; y < 960; y += 54) {
      s +=
        '<path d="M' + x0 + " " + y + " Q" + ((x0 + x1) / 2) + " " + (y + 38) + " " + x1 + " " + (y + 84) + '" ' +
        'fill="none" stroke="var(--jw-batik-stripe)" stroke-width="5" stroke-opacity="0.58"/>' +
        '<path d="M' + x0 + " " + (y + 22) + " Q" + ((x0 + x1) / 2) + " " + (y + 60) + " " + x1 + " " + (y + 106) + '" ' +
        'fill="none" stroke="var(--jw-ivory)" stroke-width="1.5" stroke-opacity="0.28"/>';
    }
    return s;
  }

  JW.ASSETS = {
    /* 1. Langit & Lingkaran Surya Jawa */
    skyJawa: svgWrap(
      '<defs>' +
        '<linearGradient id="jwSkyGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="var(--jw-sky-top)"/>' +
          '<stop offset="68%" stop-color="var(--jw-sky-bot)"/>' +
          '<stop offset="100%" stop-color="var(--jw-bg)"/>' +
        '</linearGradient>' +
        '<radialGradient id="jwSunGlow" cx="50%" cy="31%" r="44%">' +
          '<stop offset="0%" stop-color="var(--jw-sun)" stop-opacity="0.95"/>' +
          '<stop offset="56%" stop-color="var(--jw-sun)" stop-opacity="0.28"/>' +
          '<stop offset="100%" stop-color="var(--jw-sun)" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="390" height="844" fill="url(#jwSkyGrad)"/>' +
      '<rect width="390" height="844" fill="url(#jwSunGlow)"/>' +
      '<circle cx="195" cy="248" r="88" fill="var(--jw-sun)" opacity="0.88"/>' +
      '<circle cx="195" cy="248" r="106" fill="none" stroke="var(--jw-gold)" stroke-opacity="0.34" stroke-width="1.2"/>' +
      '<path d="M0 144 Q105 136 210 146 T390 142 M0 426 Q120 418 240 430 T390 424" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>'
    ),

    /* 2. Cakrawala Merapi & Siluet Candi Prambanan di Kejauhan */
    prambananHorizon: svgWrap(
      '<g fill="var(--jw-horizon)" opacity="0.6">' +
        '<path d="M-20 578 L112 372 Q165 322 195 322 Q225 322 278 372 L410 578 Z"/>' +
        /* Siluet 3 menara Candi Prambanan di sisi kanan */
        '<g transform="translate(274, 388)" fill="var(--jw-horizon)">' +
          '<polygon points="18,24 12,54 24,54"/>' +
          '<polygon points="40,0 31,54 49,54"/>' +
          '<polygon points="62,24 56,54 68,54"/>' +
          '<rect x="10" y="54" width="60" height="36"/>' +
        '</g>' +
      '</g>'
    ),

    /* 3. Awan Mega Mendung Kiri & Kanan */
    megaMendungLeft: svgWrap(
      '<g fill="var(--jw-horizon-haze)" opacity="0.68">' +
        '<path d="M-15 204 H126 C140 204 146 190 134 184 C122 178 106 184 94 184 H52 C38 184 36 170 50 166 H102 C112 166 112 154 98 154 H-15 Z"/>' +
      '</g>'
    ),

    megaMendungRight: svgWrap(
      '<g fill="var(--jw-horizon-haze)" opacity="0.68">' +
        '<path d="M405 224 H264 C250 224 244 210 256 204 C268 198 284 204 296 204 H338 C352 204 354 190 340 186 H288 C278 186 278 174 292 174 H405 Z"/>' +
      '</g>'
    ),

    /* 4. Pelataran Pendopo & Jalan Batu Keraton */
    pendopoCourtyard: svgWrap(
      '<path d="M-10 584 Q96 520 195 548 Q298 578 400 524 L400 844 L-10 844 Z" fill="var(--jw-hill-far)"/>' +
      '<path d="M-10 616 Q108 570 205 602 Q310 632 400 582 L400 844 L-10 844 Z" fill="var(--jw-hill-mid)"/>' +
      '<rect x="76" y="618" width="238" height="16" rx="2" fill="var(--jw-wood)"/>' +
      '<path d="M132 634 H258 L322 844 H68 Z" fill="var(--jw-bg-deep)" opacity="0.9"/>' +
      '<path d="M140 668 H250 M126 708 H264 M112 752 H278 M96 798 H294" stroke="var(--jw-gold)" stroke-opacity="0.34" stroke-width="2"/>'
    ),

    /* 5. Atap Joglo & Bingkai Pintu Ukir Gebyok (z=7, kamera menembus) */
    gebyokFrame: svgWrap(
      '<g>' +
        '<g fill="#000" opacity="0.14" transform="translate(0,6)">' +
          '<path d="M138 232 L195 190 L252 232 L276 286 L364 334 L26 334 L114 286 Z"/>' +
          '<rect x="76" y="332" width="18" height="328"/>' +
          '<rect x="296" y="332" width="18" height="328"/>' +
        '</g>' +
        /* Atap Tajug / Joglo bertingkat khas Jawa */
        '<path d="M142 234 L195 192 L248 234 L274 288 L364 334 L26 334 L116 288 Z" fill="var(--jw-sogan)"/>' +
        '<path d="M116 288 H274 L344 334 H46 Z" fill="var(--jw-sogan-dark)"/>' +
        /* Pilar ukir Gebyok */
        '<rect x="76" y="334" width="18" height="326" rx="2" fill="var(--jw-sogan)"/>' +
        '<rect x="296" y="334" width="18" height="326" rx="2" fill="var(--jw-sogan)"/>' +
        '<rect x="94" y="334" width="202" height="22" fill="var(--jw-sogan-dark)"/>' +
        '<path d="M98 345 H292" stroke="var(--jw-gold-bright)" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<rect x="70" y="648" width="30" height="18" rx="3" fill="var(--jw-wood)"/>' +
        '<rect x="290" y="648" width="30" height="18" rx="3" fill="var(--jw-wood)"/>' +
      '</g>'
    ),

    /* 6. Lampu Robyong Keraton (berayun via .jw-ayun-atas) */
    lampuRobyong: svgWrap(
      '<g>' +
        '<line x1="195" y1="354" x2="195" y2="394" stroke="var(--jw-gold)" stroke-width="2.5"/>' +
        '<circle cx="195" cy="408" r="24" fill="var(--jw-sun)" opacity="0.32"/>' +
        '<path d="M174 402 Q195 384 216 402 Q208 424 195 426 Q182 424 174 402 Z" fill="var(--jw-gold-bright)" stroke="var(--jw-sogan-dark)" stroke-width="1.5"/>' +
        '<circle cx="176" cy="404" r="4" fill="var(--jw-ivory)"/>' +
        '<circle cx="214" cy="404" r="4" fill="var(--jw-ivory)"/>' +
        '<circle cx="195" cy="428" r="4.5" fill="var(--jw-gold)"/>' +
      '</g>'
    ),

    /* 7. Janur Kuning Kiri & Kanan */
    janurLeft: svgWrap(
      '<g>' +
        '<path d="M26 672 Q30 318 62 174 Q78 118 118 128" fill="none" stroke="var(--jw-gold)" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M118 128 Q126 168 112 208 Q100 176 118 128 Z" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    janurRight: svgWrap(
      '<g>' +
        '<path d="M364 672 Q360 318 328 174 Q312 118 272 128" fill="none" stroke="var(--jw-gold)" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M272 128 Q264 168 278 208 Q290 176 272 128 Z" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    /* 8. Pasangan Pengantin Jawa (Blangkon + Beskap & Konde + Cunduk Mentul) */
    coupleJawaWelcome: svgWrap(
      '<g>' +
        '<ellipse cx="195" cy="642" rx="46" ry="8" fill="#000" opacity="0.16"/>' +
        /* Pengantin Pria (Blangkon & Beskap) */
        '<path d="M164 532 C154 540 150 568 150 638 H186 L184 532 Z" fill="var(--jw-wood)"/>' +
        '<path d="M153 586 H185 L186 638 H150 Z" fill="var(--jw-sogan)" opacity="0.88"/>' +
        '<circle cx="172" cy="516" r="10.5" fill="var(--jw-wood)"/>' +
        '<path d="M160 510 Q172 496 184 510 L185 516 H159 Z" fill="var(--jw-sogan)"/>' +
        /* Pengantin Wanita (Konde + 5 Cunduk Mentul emas) */
        '<path d="M204 534 C194 542 192 572 191 640 H231 C228 574 224 542 214 534 Z" fill="var(--jw-sogan)"/>' +
        '<rect x="197" y="572" width="27" height="22" rx="2" fill="var(--jw-gold-bright)" opacity="0.88"/>' +
        '<circle cx="210" cy="518" r="10" fill="var(--jw-wood)"/>' +
        '<path d="M210 508 L201 495 M210 508 L210 492 M210 508 L219 495" stroke="var(--jw-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="201" cy="495" r="2.4" fill="var(--jw-gold-bright)"/>' +
        '<circle cx="210" cy="492" r="2.4" fill="var(--jw-gold-bright)"/>' +
        '<circle cx="219" cy="495" r="2.4" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    /* 9. Burung Perkutut Jawa (berkepak .jw-kepak) */
    perkutut: svgFit(
      '<g fill="var(--jw-ivory)" stroke="var(--jw-gold)" stroke-width="1">' +
        '<path d="M8 28 Q26 16 48 24 Q64 10 82 6 Q70 22 58 28 Q70 32 78 38 Q58 36 46 34 Q28 42 14 34 Z"/>' +
        '<path d="M34 24 Q42 6 54 2 Q48 16 45 25 Z" fill="var(--jw-gold-bright)"/>' +
      '</g>',
      "0 0 90 46"
    ),

    /* 10. Bingkai Untaian Melati & Daun Depan */
    melatiTopLeft: svgWrap(
      '<g>' +
        '<path d="M-16 20 Q58 34 114 96 Q74 108 42 86 Q28 118 6 138 L-16 140 Z" fill="var(--jw-leaf-deep)"/>' +
        '<circle cx="42" cy="52" r="11" fill="var(--jw-ivory)" stroke="var(--jw-gold)" stroke-width="1.5"/>' +
        '<circle cx="42" cy="52" r="4" fill="var(--jw-gold)"/>' +
        '<circle cx="88" cy="86" r="9" fill="var(--jw-ivory)" stroke="var(--jw-gold)" stroke-width="1.5"/>' +
        '<circle cx="88" cy="86" r="3.5" fill="var(--jw-gold)"/>' +
      '</g>'
    ),

    melatiTopRight: svgWrap(
      '<g>' +
        '<path d="M406 20 Q332 34 276 96 Q316 108 348 86 Q362 118 384 138 L406 140 Z" fill="var(--jw-leaf-deep)"/>' +
        '<circle cx="348" cy="52" r="11" fill="var(--jw-ivory)" stroke="var(--jw-gold)" stroke-width="1.5"/>' +
        '<circle cx="348" cy="52" r="4" fill="var(--jw-gold)"/>' +
        '<circle cx="302" cy="86" r="9" fill="var(--jw-ivory)" stroke="var(--jw-gold)" stroke-width="1.5"/>' +
        '<circle cx="302" cy="86" r="3.5" fill="var(--jw-gold)"/>' +
      '</g>'
    ),

    foliageBottomLeft: svgWrap(
      '<g>' +
        '<path d="M-20 676 Q78 686 146 764 Q174 798 186 856 L-20 856 Z" fill="var(--jw-leaf-deep)"/>' +
        '<circle cx="52" cy="744" r="16" fill="var(--jw-ivory)"/>' +
        '<circle cx="52" cy="744" r="6" fill="var(--jw-gold)"/>' +
        '<circle cx="106" cy="788" r="14" fill="var(--jw-gold)"/>' +
      '</g>'
    ),

    foliageBottomRight: svgWrap(
      '<g>' +
        '<path d="M410 676 Q312 686 244 764 Q216 798 204 856 L410 856 Z" fill="var(--jw-leaf-deep)"/>' +
        '<circle cx="338" cy="744" r="16" fill="var(--jw-ivory)"/>' +
        '<circle cx="338" cy="744" r="6" fill="var(--jw-gold)"/>' +
        '<circle cx="284" cy="788" r="14" fill="var(--jw-gold)"/>' +
      '</g>'
    ),

    /* 11. Babak 2: Pendopo Soko Guru (y >= 404 agar teks di atas lega) */
    pendopoSokoGuru: svgWrap(
      '<rect width="390" height="844" fill="var(--jw-bg)"/>' +
      '<circle cx="195" cy="212" r="126" fill="var(--jw-sun)" opacity="0.35"/>' +
      '<path d="M-10 608 Q110 556 205 586 Q306 614 400 570 L400 844 L-10 844 Z" fill="var(--jw-hill-far)" opacity="0.58"/>' +
      '<g transform="translate(46, 404)">' +
        '<path d="M106 32 L149 0 L192 32 L214 66 L298 96 H0 L84 66 Z" fill="var(--jw-sogan)"/>' +
        '<path d="M84 66 H214 L276 96 H22 Z" fill="var(--jw-sogan-dark)"/>' +
        '<rect x="44" y="96" width="14" height="154" fill="var(--jw-wood)"/>' +
        '<rect x="240" y="96" width="14" height="154" fill="var(--jw-wood)"/>' +
        '<rect x="58" y="102" width="182" height="142" fill="var(--jw-bg-deep)" opacity="0.72"/>' +
        '<rect x="18" y="250" width="262" height="18" rx="3" fill="var(--jw-wood)"/>' +
      '</g>' +
      '<path d="M-10 658 Q195 632 400 658 L400 844 L-10 844 Z" fill="var(--jw-hill-mid)"/>'
    ),

    /* 12. Sprite 2-Frame Abdi Dalem Pembawa Payung Songsong */
    abdiDalemWalk0: svgFit(
      '<g>' +
        '<ellipse cx="48" cy="154" rx="22" ry="5" fill="#000" opacity="0.16"/>' +
        /* Payung Songsong Kerajaan */
        '<line x1="76" y1="30" x2="76" y2="112" stroke="var(--jw-wood)" stroke-width="3"/>' +
        '<path d="M48 34 Q76 14 104 34 Z" fill="var(--jw-gold-bright)" stroke="var(--jw-sogan)" stroke-width="1.5"/>' +
        /* Kaki langkah A */
        '<path d="M36 120 L26 150 M48 120 L58 150" stroke="var(--jw-wood)" stroke-width="6" stroke-linecap="round"/>' +
        /* Lurik & Jarik */
        '<path d="M30 60 Q44 56 56 62 L58 122 H26 Z" fill="var(--jw-sogan)"/>' +
        '<rect x="28" y="90" width="28" height="32" fill="var(--jw-sogan-dark)"/>' +
        '<circle cx="43" cy="44" r="10" fill="var(--jw-wood)"/>' +
        '<path d="M32 39 Q43 28 54 39 Z" fill="var(--jw-sogan)"/>' +
      '</g>',
      "0 0 112 162"
    ),

    abdiDalemWalk1: svgFit(
      '<g>' +
        '<ellipse cx="48" cy="154" rx="20" ry="5" fill="#000" opacity="0.16"/>' +
        '<line x1="76" y1="28" x2="76" y2="110" stroke="var(--jw-wood)" stroke-width="3"/>' +
        '<path d="M48 32 Q76 12 104 32 Z" fill="var(--jw-gold-bright)" stroke="var(--jw-sogan)" stroke-width="1.5"/>' +
        /* Kaki langkah B (merapat) */
        '<path d="M40 120 L38 150 M47 120 L49 150" stroke="var(--jw-wood)" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M30 59 Q44 55 56 61 L57 121 H27 Z" fill="var(--jw-sogan)"/>' +
        '<rect x="28" y="89" width="28" height="32" fill="var(--jw-sogan-dark)"/>' +
        '<circle cx="43" cy="43" r="10" fill="var(--jw-wood)"/>' +
        '<path d="M32 38 Q43 27 54 38 Z" fill="var(--jw-sogan)"/>' +
      '</g>',
      "0 0 112 162"
    ),

    /* 13. Babak 3: Bingkai Krobongan Jawa + Kembar Mayang */
    krobonganFrame: svgWrap(
      '<defs>' +
        '<mask id="jwKrobMask">' +
          '<rect width="390" height="844" fill="#fff"/>' +
          '<path d="M74 446 V282 Q74 174 195 174 Q316 174 316 282 V446 Z" fill="#000"/>' +
        '</mask>' +
      '</defs>' +
      '<path d="M70 446 V170 H320 V446 Z" fill="var(--jw-sky-top)" opacity="0.54"/>' +
      '<circle cx="195" cy="296" r="88" fill="var(--jw-sun)" opacity="0.68"/>' +
      '<rect width="390" height="844" fill="var(--jw-bg-deep)" mask="url(#jwKrobMask)" opacity="0.93"/>' +
      '<path d="M74 446 V282 Q74 174 195 174 Q316 174 316 282 V446" fill="none" stroke="var(--jw-sogan)" stroke-width="12"/>' +
      '<path d="M66 446 V282 Q66 166 195 166 Q324 166 324 282 V446" fill="none" stroke="var(--jw-gold)" stroke-width="2.5"/>' +
      '<polygon points="175,166 195,128 215,166" fill="var(--jw-gold)"/>'
    ),

    kembarMayangLeft: svgWrap(
      '<g>' +
        '<path d="M-20 844 V546 Q36 558 76 626 Q98 666 106 844 Z" fill="var(--jw-leaf-deep)"/>' +
        '<polygon points="36,592 50,558 64,592" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    kembarMayangRight: svgWrap(
      '<g>' +
        '<path d="M410 844 V530 Q356 544 316 616 Q294 658 286 844 Z" fill="var(--jw-leaf-mid)"/>' +
        '<polygon points="326,584 340,550 354,584" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    /* 14. Babak 4: Candi Prambanan Senja & Kolam Pantul */
    candiPrambananSunset: svgWrap(
      '<rect width="390" height="844" fill="var(--jw-sky-bot)"/>' +
      '<circle cx="195" cy="240" r="112" fill="var(--jw-sun)" opacity="0.58"/>' +
      '<path d="M-10 478 Q104 434 210 462 Q304 486 400 448 L400 540 L-10 540 Z" fill="var(--jw-hill-far)"/>' +
      /* 3 Candi utama Prambanan */
      '<g transform="translate(88, 344)" fill="var(--jw-sogan-dark)">' +
        '<polygon points="34,42 20,118 48,118"/>' +
        '<polygon points="107,0 84,118 130,118" fill="var(--jw-wood)"/>' +
        '<polygon points="180,42 166,118 194,118"/>' +
        '<rect x="14" y="118" width="186" height="52" fill="var(--jw-sogan)"/>' +
      '</g>' +
      /* Kolam pantulan senja */
      '<rect x="0" y="514" width="390" height="330" fill="var(--jw-water)"/>' +
      '<path d="M42 586 H166 M218 628 H346 M72 688 H254 M136 746 H330" stroke="var(--jw-water-ripple)" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>'
    ),

    /* 15. Babak 5: Latar Keraton Penutup & Pasangan 2-Frame */
    closingKeraton: svgWrap(
      '<rect width="390" height="844" fill="var(--jw-bg)"/>' +
      '<circle cx="195" cy="194" r="96" fill="var(--jw-sun)" opacity="0.65"/>' +
      '<path d="M-10 538 Q104 490 195 524 Q290 554 400 502 L400 844 L-10 844 Z" fill="var(--jw-hill-far)" opacity="0.52"/>' +
      '<path d="M-10 610 Q195 574 400 610 L400 844 L-10 844 Z" fill="var(--jw-bg-deep)"/>'
    ),

    coupleJawaBow0: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--jw-wood)"/>' +
        '<path d="M24 122 H62 L64 172 H20 Z" fill="var(--jw-sogan)"/>' +
        '<circle cx="45" cy="48" r="12.5" fill="var(--jw-wood)"/>' +
        '<path d="M32 42 Q45 26 58 42 Z" fill="var(--jw-sogan)"/>' +
        '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--jw-sogan)"/>' +
        '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--jw-gold-bright)"/>' +
        '<circle cx="96" cy="52" r="12" fill="var(--jw-wood)"/>' +
        '<path d="M96 40 L87 26 M96 40 L96 22 M96 40 L105 26" stroke="var(--jw-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
      '</g>',
      "0 0 150 188"
    ),

    coupleJawaBow1: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        '<g transform="rotate(4 45 165)">' +
          '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--jw-wood)"/>' +
          '<path d="M24 122 H62 L64 172 H20 Z" fill="var(--jw-sogan)"/>' +
          '<circle cx="45" cy="48" r="12.5" fill="var(--jw-wood)"/>' +
          '<path d="M32 42 Q45 26 58 42 Z" fill="var(--jw-sogan)"/>' +
        '</g>' +
        '<g transform="rotate(-4 96 165)">' +
          '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--jw-sogan)"/>' +
          '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--jw-gold-bright)"/>' +
          '<circle cx="96" cy="52" r="12" fill="var(--jw-wood)"/>' +
          '<path d="M96 40 L87 26 M96 40 L96 22 M96 40 L105 26" stroke="var(--jw-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
        '</g>' +
      '</g>',
      "0 0 150 188"
    ),

    /* 16. Transisi Global Daur Ulang (z=60..63): Tirai Batik Parang + Gunungan Wayang + Melati */
    batikParangLeft: svgWrap(
      '<g>' +
        '<rect x="-24" y="-20" width="224" height="884" fill="var(--jw-batik-bg)"/>' +
        parangStripes(-10, 196) +
        '<rect x="188" y="0" width="8" height="844" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    batikParangRight: svgWrap(
      '<g>' +
        '<rect x="190" y="-20" width="224" height="884" fill="var(--jw-batik-bg)"/>' +
        parangStripes(194, 400) +
        '<rect x="194" y="0" width="8" height="844" fill="var(--jw-gold-bright)"/>' +
      '</g>'
    ),

    gununganWayang: svgFit(
      '<g>' +
        '<path d="M120 12 Q186 98 196 196 H44 Q54 98 120 12 Z" fill="#000" opacity="0.22" transform="translate(0,6)"/>' +
        '<path d="M120 12 Q186 98 196 196 H44 Q54 98 120 12 Z" fill="var(--jw-sogan)" stroke="var(--jw-gold-bright)" stroke-width="4"/>' +
        /* Pohon Kalpataru emas di dalam Gunungan */
        '<line x1="120" y1="48" x2="120" y2="188" stroke="var(--jw-gold-bright)" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M120 88 Q96 76 86 92 M120 88 Q144 76 154 92 M120 124 Q86 112 72 132 M120 124 Q154 112 168 132 M120 158 Q88 148 76 168 M120 158 Q152 148 164 168" fill="none" stroke="var(--jw-gold-bright)" stroke-width="2.5" stroke-linecap="round"/>' +
        '<rect x="104" y="170" width="32" height="24" fill="var(--jw-wood)" stroke="var(--jw-gold-bright)" stroke-width="2"/>' +
      '</g>',
      "0 0 240 220"
    ),

    melatiGold: svgFit(
      '<g>' +
        '<circle cx="20" cy="10" r="6" fill="var(--jw-ivory)"/>' +
        '<circle cx="29" cy="17" r="6" fill="var(--jw-ivory)"/>' +
        '<circle cx="25" cy="28" r="6" fill="var(--jw-ivory)"/>' +
        '<circle cx="15" cy="28" r="6" fill="var(--jw-ivory)"/>' +
        '<circle cx="11" cy="17" r="6" fill="var(--jw-ivory)"/>' +
        '<circle cx="20" cy="20" r="5" fill="var(--jw-gold)"/>' +
      '</g>',
      "0 0 40 40"
    ),

    /* 17. Kartu Ilustrasi Galeri */
    galleryCards: [
      svgWrap(
        '<rect width="300" height="400" fill="var(--jw-sky-top)"/>' +
        '<circle cx="150" cy="142" r="68" fill="var(--jw-sun)"/>' +
        '<path d="M94 176 L150 132 L206 176 L276 234 H24 Z" fill="var(--jw-sogan)"/>' +
        '<rect x="52" y="234" width="16" height="120" fill="var(--jw-sogan-dark)"/>' +
        '<rect x="232" y="234" width="16" height="120" fill="var(--jw-sogan-dark)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--jw-bg-deep)"/>' +
        '<path d="M58 340 V192 Q58 110 150 110 Q242 110 242 192 V340 Z" fill="var(--jw-sky-top)" stroke="var(--jw-sogan)" stroke-width="10"/>' +
        '<path d="M122 222 C114 228 112 260 112 310 H144 L140 222 Z" fill="var(--jw-wood)"/>' +
        '<circle cx="128" cy="206" r="10" fill="var(--jw-wood)"/>' +
        '<path d="M162 224 C152 230 150 260 150 310 H184 C182 260 178 230 168 224 Z" fill="var(--jw-sogan)"/>' +
        '<circle cx="166" cy="208" r="9.5" fill="var(--jw-wood)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--jw-sky-bot)"/>' +
        '<rect y="254" width="300" height="146" fill="var(--jw-water)"/>' +
        '<circle cx="104" cy="126" r="52" fill="var(--jw-sun)"/>' +
        '<polygon points="150,124 128,254 172,254" fill="var(--jw-sogan-dark)"/>' +
        '<polygon points="104,174 88,254 120,254" fill="var(--jw-sogan)"/>' +
        '<polygon points="196,174 180,254 212,254" fill="var(--jw-sogan)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--jw-bg)"/>' +
        '<path d="M150 64 Q226 164 236 286 H64 Q74 164 150 64 Z" fill="var(--jw-sogan)" stroke="var(--jw-gold-bright)" stroke-width="4"/>' +
        '<line x1="150" y1="108" x2="150" y2="274" stroke="var(--jw-gold-bright)" stroke-width="4"/>',
        "0 0 300 400"
      )
    ]
  };
})(window);
