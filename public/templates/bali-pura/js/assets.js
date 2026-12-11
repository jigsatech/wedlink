/* ============================================================================
   Pura Senja Bali (Candi Bentar Kertas) - Layered Papercut SVG Assets
   Seluruh ilustrasi terikat CSS variables (--bl-*) sehingga langsung beradaptasi
   antara palet Senja Ubud dan Purnama Nusa.
   ============================================================================ */
(function (global) {
  "use strict";

  var BL = (global.BL = global.BL || {});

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

  BL.ASSETS = {
    /* 1. Langit Senja / Purnama + Lingkaran Matahari/Bulan */
    skySunset: svgWrap(
      '<defs>' +
        '<linearGradient id="blSkyGrad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="var(--bl-sky-top)"/>' +
          '<stop offset="68%" stop-color="var(--bl-sky-bot)"/>' +
          '<stop offset="100%" stop-color="var(--bl-bg)"/>' +
        '</linearGradient>' +
        '<radialGradient id="blSunGlow" cx="50%" cy="31%" r="44%">' +
          '<stop offset="0%" stop-color="var(--bl-sun)" stop-opacity="0.95"/>' +
          '<stop offset="56%" stop-color="var(--bl-sun)" stop-opacity="0.26"/>' +
          '<stop offset="100%" stop-color="var(--bl-sun)" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="390" height="844" fill="url(#blSkyGrad)"/>' +
      '<rect width="390" height="844" fill="url(#blSunGlow)"/>' +
      '<circle cx="195" cy="248" r="88" fill="var(--bl-sun)" opacity="0.88"/>' +
      '<circle cx="195" cy="248" r="106" fill="none" stroke="var(--bl-gold)" stroke-opacity="0.34" stroke-width="1.2"/>' +
      '<path d="M0 150 Q105 142 210 152 T390 148 M0 430 Q120 422 240 434 T390 428" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>'
    ),

    /* 2. Gunung Agung simetris */
    mountAgung: svgWrap(
      '<path d="M-20 578 L128 360 Q168 302 195 300 Q222 302 262 360 L410 578 Z" fill="#000" opacity="0.06" transform="translate(0,6)"/>' +
      '<path d="M-20 578 L128 360 Q168 302 195 300 Q222 302 262 360 L410 578 Z" fill="var(--bl-mountain)"/>' +
      '<path d="M168 320 L195 300 L222 320 L236 350 Q212 340 195 352 Q178 340 154 350 Z" fill="var(--bl-mountain-haze)" opacity="0.72"/>'
    ),

    /* 3. Awan Ukiran Bali (Kiri & Kanan) */
    cloudLeft: svgWrap(
      '<g fill="var(--bl-mountain-haze)" opacity="0.65">' +
        '<path d="M-15 204 H126 C140 204 146 190 134 184 C122 178 106 184 94 184 H52 C38 184 36 170 50 166 H102 C112 166 112 154 98 154 H-15 Z"/>' +
        '<circle cx="114" cy="194" r="10"/>' +
      '</g>'
    ),

    cloudRight: svgWrap(
      '<g fill="var(--bl-mountain-haze)" opacity="0.65">' +
        '<path d="M405 224 H264 C250 224 244 210 256 204 C268 198 284 204 296 204 H338 C352 204 354 190 340 186 H288 C278 186 278 174 292 174 H405 Z"/>' +
        '<circle cx="276" cy="214" r="10"/>' +
      '</g>'
    ),

    /* 4. Terasering Subak + Pohon Kelapa + Tangga Batu Pura */
    subakTerraces: svgWrap(
      '<path d="M-10 584 Q96 514 195 546 Q298 576 400 518 L400 844 L-10 844 Z" fill="var(--bl-hill-far)"/>' +
      '<path d="M-10 612 Q108 564 205 598 Q310 628 400 578 L400 844 L-10 844 Z" fill="var(--bl-hill-mid)"/>' +
      /* Pohon kelapa jauh di kiri & kanan */
      '<g fill="var(--bl-leaf-deep)" opacity="0.86">' +
        '<path d="M56 544 Q64 494 74 466" stroke="var(--bl-leaf-deep)" stroke-width="5" fill="none"/>' +
        '<path d="M74 466 Q46 452 34 470 Q56 468 74 466 Q58 442 74 434 Q82 452 74 466 Q102 450 112 468 Q90 468 74 466 Z"/>' +
        '<path d="M332 548 Q326 498 318 474" stroke="var(--bl-leaf-deep)" stroke-width="5" fill="none"/>' +
        '<path d="M318 474 Q292 462 282 478 Q302 476 318 474 Q314 448 326 444 Q326 462 318 474 Q346 458 358 476 Q336 476 318 474 Z"/>' +
      '</g>' +
      /* Tangga batu masuk gerbang */
      '<path d="M126 632 H264 L322 844 H68 Z" fill="var(--bl-bg-deep)" opacity="0.88"/>' +
      '<path d="M134 666 H256 M122 706 H268 M108 750 H282 M94 796 H296" stroke="var(--bl-stone)" stroke-opacity="0.32" stroke-width="2"/>'
    ),

    /* 5. Gerbang Terbelah Candi Bentar Kiri & Kanan (dipisah agar membelah saat zoom!) */
    candiLeft: svgWrap(
      '<g>' +
        '<path d="M54 664 L54 532 L68 532 L68 486 L82 486 L82 442 L96 442 L96 398 L110 398 L110 356 L124 356 L124 318 L142 318 L142 290 L158 290 L158 664 Z" fill="#000" opacity="0.13" transform="translate(4,6)"/>' +
        '<path d="M54 664 L54 532 L68 532 L68 486 L82 486 L82 442 L96 442 L96 398 L110 398 L110 356 L124 356 L124 318 L142 318 L142 290 L158 290 L158 664 Z" fill="var(--bl-stone)"/>' +
        '<rect x="148" y="290" width="10" height="374" fill="var(--bl-stone-dark)"/>' +
        '<path d="M68 532 H152 M82 486 H152 M96 442 H152 M110 398 H152 M124 356 H152" stroke="var(--bl-gold-bright)" stroke-opacity="0.6" stroke-width="2"/>' +
        '<rect x="46" y="652" width="120" height="20" rx="3" fill="var(--bl-stone-dark)"/>' +
      '</g>'
    ),

    candiRight: svgWrap(
      '<g>' +
        '<path d="M336 664 L336 532 L322 532 L322 486 L308 486 L308 442 L294 442 L294 398 L280 398 L280 356 L266 356 L266 318 L248 318 L248 290 L232 290 L232 664 Z" fill="#000" opacity="0.13" transform="translate(-4,6)"/>' +
        '<path d="M336 664 L336 532 L322 532 L322 486 L308 486 L308 442 L294 442 L294 398 L280 398 L280 356 L266 356 L266 318 L248 318 L248 290 L232 290 L232 664 Z" fill="var(--bl-stone)"/>' +
        '<rect x="232" y="290" width="10" height="374" fill="var(--bl-stone-dark)"/>' +
        '<path d="M238 532 H322 M238 486 H308 M238 442 H294 M238 398 H280 M238 356 H266" stroke="var(--bl-gold-bright)" stroke-opacity="0.6" stroke-width="2"/>' +
        '<rect x="224" y="652" width="120" height="20" rx="3" fill="var(--bl-stone-dark)"/>' +
      '</g>'
    ),

    /* 6. Penjor Bambu Melengkung Kiri & Kanan (berayun via CSS .bl-ayun-atas) */
    penjorLeft: svgWrap(
      '<g>' +
        '<path d="M24 680 Q28 320 58 174 Q74 114 118 124" fill="none" stroke="var(--bl-gold)" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M118 124 Q124 166 112 208 Q100 176 118 124 Z" fill="var(--bl-gold-bright)"/>' +
        '<line x1="114" y1="138" x2="114" y2="232" stroke="var(--bl-petal)" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="114" cy="238" r="7" fill="var(--bl-gold-bright)"/>' +
      '</g>'
    ),

    penjorRight: svgWrap(
      '<g>' +
        '<path d="M366 680 Q362 320 332 174 Q316 114 272 124" fill="none" stroke="var(--bl-gold)" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M272 124 Q266 166 278 208 Q290 176 272 124 Z" fill="var(--bl-gold-bright)"/>' +
        '<line x1="276" y1="138" x2="276" y2="232" stroke="var(--bl-petal)" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<circle cx="276" cy="238" r="7" fill="var(--bl-gold-bright)"/>' +
      '</g>'
    ),

    /* 7. Pasangan Bali Payas Agung (Babak 1, beranimasi napas .bl-napas) */
    coupleBaliWelcome: svgWrap(
      '<g>' +
        '<ellipse cx="195" cy="642" rx="46" ry="8" fill="#000" opacity="0.16"/>' +
        /* Pria (kiri) */
        '<path d="M164 532 C154 540 150 568 150 638 H186 L184 532 Z" fill="var(--bl-wood)"/>' +
        '<path d="M153 586 H185 L186 638 H150 Z" fill="var(--bl-gold)" opacity="0.78"/>' +
        '<circle cx="172" cy="516" r="10.5" fill="var(--bl-wood)"/>' +
        '<path d="M160 508 L172 492 L184 508 Z" fill="var(--bl-gold-bright)"/>' +
        /* Wanita (kanan) */
        '<path d="M204 534 C194 542 192 572 191 640 H231 C228 574 224 542 214 534 Z" fill="var(--bl-stone)"/>' +
        '<rect x="197" y="572" width="27" height="22" rx="2" fill="var(--bl-gold-bright)" opacity="0.88"/>' +
        '<circle cx="210" cy="518" r="10" fill="var(--bl-wood)"/>' +
        '<path d="M196 510 L210 486 L224 510 Z" fill="var(--bl-gold-bright)"/>' +
      '</g>'
    ),

    /* 8. Burung Tropis Bali (berkepak .bl-kepak) */
    bird: svgFit(
      '<g fill="var(--bl-petal)" stroke="var(--bl-gold)" stroke-width="1">' +
        '<path d="M8 28 Q26 16 48 24 Q64 10 82 6 Q70 22 58 28 Q70 32 78 38 Q58 36 46 34 Q28 42 14 34 Z"/>' +
        '<path d="M34 24 Q42 6 54 2 Q48 16 45 25 Z" fill="var(--bl-gold-bright)"/>' +
      '</g>',
      "0 0 90 46"
    ),

    /* 9. Bingkai Daun Tropis & Kamboja Depan (4 sudut foreground) */
    palmTopLeft: svgWrap(
      '<g>' +
        '<path d="M-16 20 Q58 34 114 96 Q74 108 42 86 Q28 118 6 138 L-16 140 Z" fill="var(--bl-leaf-deep)"/>' +
        '<path d="M-10 48 Q46 66 86 122" fill="none" stroke="var(--bl-leaf-light)" stroke-width="2.5"/>' +
        '<circle cx="42" cy="52" r="12" fill="var(--bl-petal)" stroke="var(--bl-gold)" stroke-width="1.5"/>' +
        '<circle cx="42" cy="52" r="4.5" fill="var(--bl-petal-core)"/>' +
        '<circle cx="88" cy="86" r="10" fill="var(--bl-petal)" stroke="var(--bl-gold)" stroke-width="1.5"/>' +
        '<circle cx="88" cy="86" r="3.5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    palmTopRight: svgWrap(
      '<g>' +
        '<path d="M406 20 Q332 34 276 96 Q316 108 348 86 Q362 118 384 138 L406 140 Z" fill="var(--bl-leaf-deep)"/>' +
        '<path d="M400 48 Q344 66 304 122" fill="none" stroke="var(--bl-leaf-light)" stroke-width="2.5"/>' +
        '<circle cx="348" cy="52" r="12" fill="var(--bl-petal)" stroke="var(--bl-gold)" stroke-width="1.5"/>' +
        '<circle cx="348" cy="52" r="4.5" fill="var(--bl-petal-core)"/>' +
        '<circle cx="302" cy="86" r="10" fill="var(--bl-petal)" stroke="var(--bl-gold)" stroke-width="1.5"/>' +
        '<circle cx="302" cy="86" r="3.5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    foliageBottomLeft: svgWrap(
      '<g>' +
        '<path d="M-20 676 Q78 686 146 764 Q174 798 186 856 L-20 856 Z" fill="var(--bl-leaf-deep)"/>' +
        '<path d="M-10 732 Q74 742 126 838" fill="none" stroke="var(--bl-leaf-light)" stroke-width="3"/>' +
        '<circle cx="52" cy="744" r="18" fill="var(--bl-petal)"/>' +
        '<circle cx="52" cy="744" r="6" fill="var(--bl-petal-core)"/>' +
        '<circle cx="106" cy="788" r="15" fill="var(--bl-petal)"/>' +
        '<circle cx="106" cy="788" r="5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    foliageBottomRight: svgWrap(
      '<g>' +
        '<path d="M410 676 Q312 686 244 764 Q216 798 204 856 L410 856 Z" fill="var(--bl-leaf-deep)"/>' +
        '<path d="M400 732 Q316 742 264 838" fill="none" stroke="var(--bl-leaf-light)" stroke-width="3"/>' +
        '<circle cx="338" cy="744" r="18" fill="var(--bl-petal)"/>' +
        '<circle cx="338" cy="744" r="6" fill="var(--bl-petal-core)"/>' +
        '<circle cx="284" cy="788" r="15" fill="var(--bl-petal)"/>' +
        '<circle cx="284" cy="788" r="5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    /* 10. Babak 2: Bale Bengong Bali & Kolam Teratai */
    balePavilion: svgWrap(
      '<rect width="390" height="844" fill="var(--bl-bg)"/>' +
      '<circle cx="195" cy="212" r="126" fill="var(--bl-sun)" opacity="0.35"/>' +
      '<path d="M-10 606 Q110 554 205 584 Q306 612 400 568 L400 844 L-10 844 Z" fill="var(--bl-hill-far)" opacity="0.58"/>' +
      /* Bale Bengong berornamen atap tajuk (diposisikan lebih rendah agar teks di atas lega) */
      '<g transform="translate(52, 398)">' +
        '<path d="M142 0 L286 92 H-2 Z" fill="var(--bl-wood)"/>' +
        '<path d="M142 12 L262 88 H22 Z" fill="var(--bl-stone-dark)"/>' +
        '<rect x="138" y="-12" width="8" height="16" fill="var(--bl-gold-bright)"/>' +
        '<rect x="36" y="92" width="14" height="154" fill="var(--bl-stone)"/>' +
        '<rect x="234" y="92" width="14" height="154" fill="var(--bl-stone)"/>' +
        '<rect x="50" y="96" width="184" height="142" fill="var(--bl-bg-deep)" opacity="0.72"/>' +
        '<rect x="18" y="246" width="248" height="22" rx="3" fill="var(--bl-stone-dark)"/>' +
      '</g>' +
      /* Pelataran batu & kolam */
      '<path d="M-10 656 Q195 630 400 656 L400 844 L-10 844 Z" fill="var(--bl-hill-mid)"/>'
    ),

    /* 11. Sprite 2-Frame Pembawa Gebogan (sesajen bertingkat di kepala) */
    geboganWalk0: svgFit(
      '<g>' +
        '<ellipse cx="48" cy="162" rx="22" ry="5" fill="#000" opacity="0.16"/>' +
        /* Gebogan di atas kepala */
        '<polygon points="34,38 62,38 56,8 40,8" fill="var(--bl-gold)"/>' +
        '<circle cx="48" cy="6" r="5" fill="var(--bl-petal)"/>' +
        '<rect x="30" y="38" width="36" height="6" rx="2" fill="var(--bl-stone)"/>' +
        /* Kaki langkah A */
        '<path d="M40 128 L30 158 M52 128 L62 158" stroke="var(--bl-wood)" stroke-width="6" stroke-linecap="round"/>' +
        /* Kebaya & Kamen Bali */
        '<path d="M33 66 Q48 62 61 68 L64 132 H30 Z" fill="var(--bl-stone)"/>' +
        '<rect x="33" y="88" width="28" height="8" rx="2" fill="var(--bl-gold-bright)"/>' +
        '<circle cx="48" cy="52" r="9.5" fill="var(--bl-wood)"/>' +
      '</g>',
      "0 0 96 170"
    ),

    geboganWalk1: svgFit(
      '<g>' +
        '<ellipse cx="48" cy="162" rx="20" ry="5" fill="#000" opacity="0.16"/>' +
        '<polygon points="34,36 62,36 56,6 40,6" fill="var(--bl-gold)"/>' +
        '<circle cx="48" cy="4" r="5" fill="var(--bl-petal)"/>' +
        '<rect x="30" y="36" width="36" height="6" rx="2" fill="var(--bl-stone)"/>' +
        /* Kaki langkah B (merapat) */
        '<path d="M44 128 L42 158 M51 128 L53 158" stroke="var(--bl-wood)" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M33 65 Q48 61 61 67 L62 131 H32 Z" fill="var(--bl-stone)"/>' +
        '<rect x="33" y="87" width="28" height="8" rx="2" fill="var(--bl-gold-bright)"/>' +
        '<circle cx="48" cy="51" r="9.5" fill="var(--bl-wood)"/>' +
      '</g>',
      "0 0 96 170"
    ),

    /* 12. Babak 3: Portal Lengkung Kori Agung + Monstera */
    koriAgungFrame: svgWrap(
      '<defs>' +
        '<mask id="blKoriMask">' +
          '<rect width="390" height="844" fill="#fff"/>' +
          '<path d="M84 446 V288 Q84 176 195 176 Q306 176 306 288 V446 Z" fill="#000"/>' +
        '</mask>' +
      '</defs>' +
      /* Pemandangan Gunung Agung di balik lengkungan Kori Agung */
      '<path d="M74 446 V170 H316 V446 Z" fill="var(--bl-sky-top)" opacity="0.52"/>' +
      '<path d="M80 416 L152 292 Q195 246 238 292 L310 416 Z" fill="var(--bl-mountain)" opacity="0.72"/>' +
      /* Dinding batu dengan lubang lengkung Kori Agung */
      '<rect width="390" height="844" fill="var(--bl-bg-deep)" mask="url(#blKoriMask)" opacity="0.93"/>' +
      /* Bingkai ukiran emas di tepi lengkungan */
      '<path d="M84 446 V288 Q84 176 195 176 Q306 176 306 288 V446" fill="none" stroke="var(--bl-stone)" stroke-width="12"/>' +
      '<path d="M76 446 V288 Q76 168 195 168 Q314 168 314 288 V446" fill="none" stroke="var(--bl-gold)" stroke-width="2"/>' +
      '<polygon points="175,168 195,126 215,168" fill="var(--bl-gold)"/>'
    ),

    monsteraLeft: svgWrap(
      '<g>' +
        '<path d="M-20 844 V546 Q36 558 76 626 Q98 666 106 844 Z" fill="var(--bl-leaf-deep)"/>' +
        '<circle cx="48" cy="606" r="16" fill="var(--bl-petal)"/>' +
        '<circle cx="48" cy="606" r="5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    palmsRight: svgWrap(
      '<g>' +
        '<path d="M410 844 V530 Q356 544 316 616 Q294 658 286 844 Z" fill="var(--bl-leaf-mid)"/>' +
        '<circle cx="342" cy="596" r="16" fill="var(--bl-petal)"/>' +
        '<circle cx="342" cy="596" r="5" fill="var(--bl-petal-core)"/>' +
      '</g>'
    ),

    /* 13. Babak 4: Tebing Pura Tanah Lot & Ombak Senja */
    tanahLotCliff: svgWrap(
      '<rect width="390" height="844" fill="var(--bl-sky-bot)"/>' +
      '<circle cx="195" cy="236" r="112" fill="var(--bl-sun)" opacity="0.58"/>' +
      /* Laut & riak cahaya keemasan */
      '<rect x="0" y="514" width="390" height="330" fill="var(--bl-water)"/>' +
      '<path d="M42 586 H166 M218 628 H346 M72 688 H254 M136 746 H330" stroke="var(--bl-water-ripple)" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>' +
      /* Tebing karang + Pura Meru bertingkat di sisi kanan */
      '<path d="M126 534 Q188 456 266 470 Q342 482 400 448 L400 562 L114 562 Z" fill="var(--bl-wood)"/>' +
      '<g transform="translate(232, 336)" fill="var(--bl-stone-dark)">' +
        '<rect x="42" y="106" width="26" height="32"/>' +
        '<path d="M22 106 L55 82 L88 106 Z"/>' +
        '<path d="M28 84 L55 62 L82 84 Z"/>' +
        '<path d="M34 64 L55 44 L76 64 Z"/>' +
        '<path d="M40 46 L55 24 L70 46 Z"/>' +
        '<rect x="53" y="10" width="4" height="16" fill="var(--bl-gold-bright)"/>' +
      '</g>' +
      /* Siluet batu karang kiri */
      '<path d="M-10 536 Q42 496 92 536 L112 562 H-10 Z" fill="var(--bl-stone-dark)" opacity="0.85"/>'
    ),

    /* 14. Babak 5: Taman Ubud Penutup & Pasangan Sembah 2-Frame */
    closingUbud: svgWrap(
      '<rect width="390" height="844" fill="var(--bl-bg)"/>' +
      '<circle cx="195" cy="194" r="96" fill="var(--bl-sun)" opacity="0.65"/>' +
      '<path d="M-10 538 Q104 490 195 524 Q290 554 400 502 L400 844 L-10 844 Z" fill="var(--bl-hill-far)" opacity="0.52"/>' +
      '<path d="M-10 610 Q195 574 400 610 L400 844 L-10 844 Z" fill="var(--bl-bg-deep)"/>'
    ),

    coupleSembah0: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--bl-wood)"/>' +
        '<path d="M24 122 H62 L64 172 H20 Z" fill="var(--bl-gold)" opacity="0.78"/>' +
        '<circle cx="45" cy="48" r="12.5" fill="var(--bl-wood)"/>' +
        '<path d="M32 40 L45 24 L58 40 Z" fill="var(--bl-gold-bright)"/>' +
        '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--bl-stone)"/>' +
        '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--bl-gold-bright)"/>' +
        '<circle cx="96" cy="52" r="12" fill="var(--bl-wood)"/>' +
        '<path d="M82 44 L96 20 L110 44 Z" fill="var(--bl-gold-bright)"/>' +
      '</g>',
      "0 0 150 188"
    ),

    coupleSembah1: svgFit(
      '<g>' +
        '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
        '<g transform="rotate(4 45 165)">' +
          '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--bl-wood)"/>' +
          '<path d="M24 122 H62 L64 172 H20 Z" fill="var(--bl-gold)" opacity="0.78"/>' +
          '<circle cx="45" cy="48" r="12.5" fill="var(--bl-wood)"/>' +
          '<path d="M32 40 L45 24 L58 40 Z" fill="var(--bl-gold-bright)"/>' +
        '</g>' +
        '<g transform="rotate(-4 96 165)">' +
          '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--bl-stone)"/>' +
          '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--bl-gold-bright)"/>' +
          '<circle cx="96" cy="52" r="12" fill="var(--bl-wood)"/>' +
          '<path d="M82 44 L96 20 L110 44 Z" fill="var(--bl-gold-bright)"/>' +
        '</g>' +
      '</g>',
      "0 0 150 188"
    ),

    /* 15. Transisi Global Daur Ulang (z=60..63): Pintu Kori Bali + Mandala Teratai + Kamboja */
    koriDoorLeft: svgWrap(
      '<g>' +
        '<rect x="-24" y="-20" width="224" height="884" fill="var(--bl-door-wood)"/>' +
        '<rect x="-24" y="-20" width="224" height="884" fill="none" stroke="var(--bl-door-carve)" stroke-width="14"/>' +
        '<rect x="20" y="64" width="144" height="310" rx="6" fill="none" stroke="var(--bl-gold)" stroke-width="3" opacity="0.72"/>' +
        '<rect x="20" y="424" width="144" height="330" rx="6" fill="none" stroke="var(--bl-gold)" stroke-width="3" opacity="0.72"/>' +
        '<circle cx="176" cy="422" r="10" fill="var(--bl-gold-bright)"/>' +
      '</g>'
    ),

    koriDoorRight: svgWrap(
      '<g>' +
        '<rect x="190" y="-20" width="224" height="884" fill="var(--bl-door-wood)"/>' +
        '<rect x="190" y="-20" width="224" height="884" fill="none" stroke="var(--bl-door-carve)" stroke-width="14"/>' +
        '<rect x="226" y="64" width="144" height="310" rx="6" fill="none" stroke="var(--bl-gold)" stroke-width="3" opacity="0.72"/>' +
        '<rect x="226" y="424" width="144" height="330" rx="6" fill="none" stroke="var(--bl-gold)" stroke-width="3" opacity="0.72"/>' +
        '<circle cx="214" cy="422" r="10" fill="var(--bl-gold-bright)"/>' +
      '</g>'
    ),

    padmaMandala: svgFit(
      '<g>' +
        '<circle cx="120" cy="120" r="88" fill="#000" opacity="0.22" transform="translate(0,6)"/>' +
        '<circle cx="120" cy="120" r="88" fill="var(--bl-stone)" stroke="var(--bl-gold-bright)" stroke-width="4"/>' +
        '<g fill="var(--bl-gold-bright)" opacity="0.9">' +
          '<ellipse cx="120" cy="56" rx="14" ry="34"/>' +
          '<ellipse cx="120" cy="184" rx="14" ry="34"/>' +
          '<ellipse cx="56" cy="120" rx="34" ry="14"/>' +
          '<ellipse cx="184" cy="120" rx="34" ry="14"/>' +
          '<ellipse cx="75" cy="75" rx="14" ry="32" transform="rotate(-45 75 75)"/>' +
          '<ellipse cx="165" cy="165" rx="14" ry="32" transform="rotate(-45 165 165)"/>' +
          '<ellipse cx="165" cy="75" rx="14" ry="32" transform="rotate(45 165 75)"/>' +
          '<ellipse cx="75" cy="165" rx="14" ry="32" transform="rotate(45 75 165)"/>' +
        '</g>' +
        '<circle cx="120" cy="120" r="24" fill="var(--bl-title)" stroke="var(--bl-gold-bright)" stroke-width="3"/>' +
      '</g>',
      "0 0 240 240"
    ),

    frangipani: svgFit(
      '<g>' +
        '<ellipse cx="20" cy="9" rx="6" ry="9" fill="var(--bl-petal)"/>' +
        '<ellipse cx="20" cy="9" rx="6" ry="9" fill="var(--bl-petal)" transform="rotate(72 20 20)"/>' +
        '<ellipse cx="20" cy="9" rx="6" ry="9" fill="var(--bl-petal)" transform="rotate(144 20 20)"/>' +
        '<ellipse cx="20" cy="9" rx="6" ry="9" fill="var(--bl-petal)" transform="rotate(216 20 20)"/>' +
        '<ellipse cx="20" cy="9" rx="6" ry="9" fill="var(--bl-petal)" transform="rotate(288 20 20)"/>' +
        '<circle cx="20" cy="20" r="5" fill="var(--bl-petal-core)"/>' +
      '</g>',
      "0 0 40 40"
    ),

    /* 16. Kartu Ilustrasi Galeri */
    galleryCards: [
      svgWrap(
        '<rect width="300" height="400" fill="var(--bl-sky-top)"/>' +
        '<circle cx="150" cy="142" r="68" fill="var(--bl-sun)"/>' +
        '<path d="M0 320 L92 204 Q150 156 208 204 L300 320 V400 H0 Z" fill="var(--bl-mountain)"/>' +
        '<path d="M74 340 V240 H102 V204 H124 V340 Z M226 340 V240 H198 V204 H176 V340 Z" fill="var(--bl-stone)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--bl-bg-deep)"/>' +
        '<path d="M62 340 V192 Q62 110 150 110 Q238 110 238 192 V340 Z" fill="var(--bl-sky-top)" stroke="var(--bl-stone)" stroke-width="10"/>' +
        '<path d="M122 222 C114 228 112 260 112 310 H144 L140 222 Z" fill="var(--bl-wood)"/>' +
        '<circle cx="128" cy="206" r="10" fill="var(--bl-wood)"/>' +
        '<path d="M162 224 C152 230 150 260 150 310 H184 C182 260 178 230 168 224 Z" fill="var(--bl-stone)"/>' +
        '<circle cx="166" cy="208" r="9.5" fill="var(--bl-wood)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--bl-sky-bot)"/>' +
        '<rect y="254" width="300" height="146" fill="var(--bl-water)"/>' +
        '<circle cx="104" cy="126" r="52" fill="var(--bl-sun)"/>' +
        '<path d="M122 260 Q186 210 250 222 Q284 230 300 212 V270 H112 Z" fill="var(--bl-wood)"/>' +
        '<polygon points="214,142 236,196 192,196" fill="var(--bl-stone-dark)"/>',
        "0 0 300 400"
      ),
      svgWrap(
        '<rect width="300" height="400" fill="var(--bl-bg)"/>' +
        '<circle cx="150" cy="190" r="84" fill="var(--bl-stone)" stroke="var(--bl-gold-bright)" stroke-width="4"/>' +
        '<circle cx="150" cy="190" r="32" fill="var(--bl-title)" stroke="var(--bl-gold-bright)" stroke-width="3"/>',
        "0 0 300 400"
      )
    ]
  };
})(window);
