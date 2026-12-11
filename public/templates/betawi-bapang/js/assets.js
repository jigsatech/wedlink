/* ============================================================================
   Rumah Bapang Betawi (Ondel-Ondel Kertas) - Layered Papercut SVG Assets
   Seluruh ilustrasi terikat CSS variables (--bt-*) agar otomatis beradaptasi
   antara palet Surya Betawi dan Malam Batavia.
   ============================================================================ */
(function (global) {
  "use strict";

  var BT = (global.BT = global.BT || {});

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

  /* Helper membuat deretan segitiga Gigi Balang Betawi */
  function gigiBalangStrip(x0, y0, count, w, h, fill) {
    var pts = "";
    for (var i = 0; i < count; i++) {
      var x = x0 + i * w;
      pts +=
        '<polygon points="' +
        x + "," + y0 + " " +
        (x + w / 2) + "," + (y0 + h) + " " +
        (x + w) + "," + y0 +
        '" fill="' + fill + '"/>';
    }
    return pts;
  }

  /* Helper membuat sinar mahkota Kembang Kelapa (Manggar) */
  function kembangKelapaCrown(cx, cy, r) {
    var rays = "";
    var angles = [-65, -40, -15, 10, 35, 60];
    for (var i = 0; i < angles.length; i++) {
      var rad = (angles[i] * Math.PI) / 180;
      var x2 = (cx + Math.sin(rad) * r).toFixed(1);
      var y2 = (cy - Math.cos(rad) * r).toFixed(1);
      rays +=
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '" stroke="var(--bt-gold)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="' + x2 + '" cy="' + y2 + '" r="3.4" fill="' + (i % 2 === 0 ? "var(--bt-red)" : "var(--bt-gold-bright)") + '"/>';
    }
    return rays;
  }

  BT.ASSETS = {
      /* 1. Langit & Lingkaran Surya Betawi / Bulan Batavia */
      skyBetawi: svgWrap(
        '<defs>' +
          '<linearGradient id="btSkyGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="var(--bt-sky-top)"/>' +
            '<stop offset="68%" stop-color="var(--bt-sky-bot)"/>' +
            '<stop offset="100%" stop-color="var(--bt-bg)"/>' +
          '</linearGradient>' +
          '<radialGradient id="btSunGlow" cx="50%" cy="31%" r="44%">' +
            '<stop offset="0%" stop-color="var(--bt-sun)" stop-opacity="0.95"/>' +
            '<stop offset="56%" stop-color="var(--bt-sun)" stop-opacity="0.28"/>' +
            '<stop offset="100%" stop-color="var(--bt-sun)" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="390" height="844" fill="url(#btSkyGrad)"/>' +
        '<rect width="390" height="844" fill="url(#btSunGlow)"/>' +
        '<circle cx="195" cy="248" r="88" fill="var(--bt-sun)" opacity="0.88"/>' +
        '<circle cx="195" cy="248" r="106" fill="none" stroke="var(--bt-gold)" stroke-opacity="0.34" stroke-width="1.2"/>' +
        '<path d="M0 144 Q105 136 210 146 T390 142 M0 426 Q120 418 240 430 T390 424" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1"/>'
      ),

      /* 2. Cakrawala Batavia & Siluet Monas di Kejauhan */
      cityHorizon: svgWrap(
        '<g fill="var(--bt-horizon)" opacity="0.58">' +
          '<path d="M-20 580 Q75 510 155 540 Q235 508 310 538 Q360 520 410 554 L410 620 L-20 620 Z"/>' +
          /* Siluet Monas halus di sisi kanan belakang */
          '<g transform="translate(278, 344)" fill="var(--bt-horizon)">' +
            '<polygon points="18,12 14,24 22,24" fill="var(--bt-gold-bright)"/>' +
            '<rect x="12" y="24" width="12" height="5"/>' +
            '<polygon points="15,29 21,29 23,144 13,144"/>' +
            '<polygon points="4,144 32,144 36,158 0,158"/>' +
          '</g>' +
        '</g>'
      ),

      /* 3. Awan Lengkung Kiri & Kanan */
      cloudLeft: svgWrap(
        '<g fill="var(--bt-horizon-haze)" opacity="0.68">' +
          '<path d="M-15 204 H126 C140 204 146 190 134 184 C122 178 106 184 94 184 H52 C38 184 36 170 50 166 H102 C112 166 112 154 98 154 H-15 Z"/>' +
        '</g>'
      ),

      cloudRight: svgWrap(
        '<g fill="var(--bt-horizon-haze)" opacity="0.68">' +
          '<path d="M405 224 H264 C250 224 244 210 256 204 C268 198 284 204 296 204 H338 C352 204 354 190 340 186 H288 C278 186 278 174 292 174 H405 Z"/>' +
        '</g>'
      ),

      /* 4. Teras Rumah Bapang Betawi + Langkan + Halaman */
      rumahBapang: svgWrap(
        '<path d="M-10 584 Q96 520 195 548 Q298 578 400 524 L400 844 L-10 844 Z" fill="var(--bt-hill-far)"/>' +
        '<path d="M-10 616 Q108 570 205 602 Q310 632 400 582 L400 844 L-10 844 Z" fill="var(--bt-hill-mid)"/>' +
        /* Teras & Langkan kayu Betawi */
        '<rect x="74" y="618" width="242" height="16" rx="2" fill="var(--bt-wood)"/>' +
        '<path d="M84 602 H136 M254 602 H306 M96 602 V618 M116 602 V618 M274 602 V618 M294 602 V618" stroke="var(--bt-gold)" stroke-width="3"/>' +
        /* Jalan masuk batu bata teras */
        '<path d="M132 634 H258 L322 844 H68 Z" fill="var(--bt-bg-deep)" opacity="0.9"/>' +
        '<path d="M140 668 H250 M126 708 H264 M112 752 H278 M96 798 H294" stroke="var(--bt-gold)" stroke-opacity="0.34" stroke-width="2"/>'
      ),

      /* 5. Bingkai Atap Bapang & Lisplank Gigi Balang (z=7, kamera menembus) */
      gigiBalangFrame: svgWrap(
        '<g>' +
          '<g fill="#000" opacity="0.14" transform="translate(0,6)">' +
            '<path d="M22 332 L195 256 L368 332 L348 348 H42 Z"/>' +
            '<rect x="64" y="346" width="16" height="314"/>' +
            '<rect x="310" y="346" width="16" height="314"/>' +
          '</g>' +
          /* Atap Bapang Betawi */
          '<path d="M22 330 L195 254 L368 330 L348 344 H42 Z" fill="var(--bt-red)"/>' +
          '<path d="M48 330 L195 268 L342 330 Z" fill="var(--bt-red-dark)"/>' +
          /* Tiang teras Betawi */
          '<rect x="64" y="344" width="16" height="314" rx="2" fill="var(--bt-title)"/>' +
          '<rect x="310" y="344" width="16" height="314" rx="2" fill="var(--bt-title)"/>' +
          '<rect x="58" y="646" width="28" height="18" rx="3" fill="var(--bt-wood)"/>' +
          '<rect x="304" y="646" width="28" height="18" rx="3" fill="var(--bt-wood)"/>' +
          /* Lisplank Gigi Balang hijau-emas di bawah atap */
          '<rect x="42" y="342" width="306" height="12" fill="var(--bt-title)"/>' +
          gigiBalangStrip(46, 354, 15, 20, 14, "var(--bt-gold-bright)") +
        '</g>'
      ),

      /* 6. Sepasang Ondel-Ondel Kiri (Pria) & Kanan (Wanita) - membelah keluar saat zoom! */
      ondelLeft: svgWrap(
        '<g>' +
          '<ellipse cx="52" cy="662" rx="30" ry="7" fill="#000" opacity="0.16"/>' +
          kembangKelapaCrown(52, 466, 36) +
          /* Badan Ondel-Ondel pria */
          '<path d="M26 520 L78 520 L86 658 H18 Z" fill="var(--bt-title)"/>' +
          '<path d="M36 520 L68 520 L72 572 H32 Z" fill="var(--bt-gold)"/>' +
          '<rect x="26" y="592" width="52" height="12" fill="var(--bt-gold-bright)" opacity="0.85"/>' +
          /* Topeng wajah merah khas Ondel-Ondel pria */
          '<circle cx="52" cy="494" r="20" fill="var(--bt-red)" stroke="var(--bt-gold-bright)" stroke-width="2"/>' +
          '<circle cx="45" cy="490" r="3" fill="#fff"/><circle cx="59" cy="490" r="3" fill="#fff"/>' +
          '<path d="M44 501 Q52 507 60 501" fill="none" stroke="var(--bt-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
        '</g>'
      ),

      ondelRight: svgWrap(
        '<g>' +
          '<ellipse cx="338" cy="662" rx="30" ry="7" fill="#000" opacity="0.16"/>' +
          kembangKelapaCrown(338, 466, 36) +
          /* Badan Ondel-Ondel wanita */
          '<path d="M312 520 L364 520 L372 658 H304 Z" fill="var(--bt-red)"/>' +
          '<path d="M322 520 L354 520 L358 572 H318 Z" fill="var(--bt-title)"/>' +
          '<rect x="312" y="592" width="52" height="12" fill="var(--bt-gold-bright)" opacity="0.85"/>' +
          /* Topeng wajah gading khas Ondel-Ondel wanita */
          '<circle cx="338" cy="494" r="20" fill="var(--bt-ivory)" stroke="var(--bt-gold)" stroke-width="2"/>' +
          '<circle cx="331" cy="490" r="2.8" fill="var(--bt-wood)"/><circle cx="345" cy="490" r="2.8" fill="var(--bt-wood)"/>' +
          '<path d="M331 501 Q338 506 345 501" fill="none" stroke="var(--bt-red)" stroke-width="2" stroke-linecap="round"/>' +
        '</g>'
      ),

      /* 7. Kembang Kelapa (Manggar) Kiri & Kanan (berayun via .bt-ayun-atas) */
      kembangKelapaLeft: svgWrap(
        '<g>' +
          '<line x1="72" y1="0" x2="72" y2="128" stroke="var(--bt-wood)" stroke-width="2"/>' +
          '<circle cx="72" cy="144" r="22" fill="var(--bt-sun)" opacity="0.35"/>' +
          '<path d="M72 126 Q42 150 38 192 M72 126 Q56 164 58 206 M72 126 Q88 164 86 206 M72 126 Q102 150 106 192" fill="none" stroke="var(--bt-gold)" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="38" cy="192" r="5" fill="var(--bt-red)"/>' +
          '<circle cx="58" cy="206" r="5" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="86" cy="206" r="5" fill="var(--bt-title)"/>' +
          '<circle cx="106" cy="192" r="5" fill="var(--bt-red)"/>' +
        '</g>'
      ),

      kembangKelapaRight: svgWrap(
        '<g>' +
          '<line x1="318" y1="0" x2="318" y2="146" stroke="var(--bt-wood)" stroke-width="2"/>' +
          '<circle cx="318" cy="162" r="22" fill="var(--bt-sun)" opacity="0.35"/>' +
          '<path d="M318 144 Q288 168 284 210 M318 144 Q302 182 304 224 M318 144 Q334 182 332 224 M318 144 Q348 168 352 210" fill="none" stroke="var(--bt-gold)" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="284" cy="210" r="5" fill="var(--bt-red)"/>' +
          '<circle cx="304" cy="224" r="5" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="332" cy="224" r="5" fill="var(--bt-title)"/>' +
          '<circle cx="352" cy="210" r="5" fill="var(--bt-red)"/>' +
        '</g>'
      ),

      /* 8. Pasangan Pengantin Adat Betawi (Peci Alpie + Mahkota Siangko) */
      coupleBetawiWelcome: svgWrap(
        '<g>' +
          '<ellipse cx="195" cy="642" rx="46" ry="8" fill="#000" opacity="0.16"/>' +
          /* Pengantin Pria (kiri) */
          '<path d="M164 532 C154 540 150 568 150 638 H186 L184 532 Z" fill="var(--bt-wood)"/>' +
          '<path d="M166 532 L175 568 L182 532 Z" fill="var(--bt-gold-bright)" opacity="0.88"/>' +
          '<circle cx="172" cy="516" r="10.5" fill="var(--bt-wood)"/>' +
          '<rect x="160" y="497" width="24" height="12" rx="3" fill="var(--bt-red)"/>' +
          /* Pengantin Wanita (kanan) dengan Mahkota Siangko */
          '<path d="M204 534 C194 542 192 572 191 640 H231 C228 574 224 542 214 534 Z" fill="var(--bt-red)"/>' +
          '<rect x="197" y="572" width="27" height="16" rx="2" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="210" cy="518" r="10" fill="var(--bt-wood)"/>' +
          '<path d="M196 512 Q210 486 224 512 Z" fill="var(--bt-gold-bright)"/>' +
          '<path d="M198 512 L195 538 M222 512 L225 538" stroke="var(--bt-gold-bright)" stroke-width="2" stroke-linecap="round"/>' +
        '</g>'
      ),

      /* 9. Burung Elang Bondol Jakarta (berkepak .bt-kepak) */
      elangBondol: svgFit(
        '<g fill="var(--bt-red)" stroke="var(--bt-gold-bright)" stroke-width="1">' +
          '<path d="M8 28 Q26 16 48 24 Q64 10 82 6 Q70 22 58 28 Q70 32 78 38 Q58 36 46 34 Q28 42 14 34 Z"/>' +
          '<path d="M34 24 Q42 6 54 2 Q48 16 45 25 Z" fill="var(--bt-ivory)"/>' +
        '</g>',
        "0 0 90 46"
      ),

      /* 10. Bingkai Untaian Melati & Daun Tropis Depan (4 sudut foreground) */
      melatiTopLeft: svgWrap(
        '<g>' +
          '<path d="M-16 20 Q58 34 114 96 Q74 108 42 86 Q28 118 6 138 L-16 140 Z" fill="var(--bt-leaf-deep)"/>' +
          '<circle cx="42" cy="52" r="11" fill="var(--bt-ivory)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          '<circle cx="42" cy="52" r="4" fill="var(--bt-gold)"/>' +
          '<circle cx="88" cy="86" r="9" fill="var(--bt-ivory)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          '<circle cx="88" cy="86" r="3.5" fill="var(--bt-gold)"/>' +
        '</g>'
      ),

      melatiTopRight: svgWrap(
        '<g>' +
          '<path d="M406 20 Q332 34 276 96 Q316 108 348 86 Q362 118 384 138 L406 140 Z" fill="var(--bt-leaf-deep)"/>' +
          '<circle cx="348" cy="52" r="11" fill="var(--bt-ivory)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          '<circle cx="348" cy="52" r="4" fill="var(--bt-gold)"/>' +
          '<circle cx="302" cy="86" r="9" fill="var(--bt-ivory)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          '<circle cx="302" cy="86" r="3.5" fill="var(--bt-gold)"/>' +
        '</g>'
      ),

      foliageBottomLeft: svgWrap(
        '<g>' +
          '<path d="M-20 676 Q78 686 146 764 Q174 798 186 856 L-20 856 Z" fill="var(--bt-leaf-deep)"/>' +
          '<circle cx="52" cy="744" r="16" fill="var(--bt-ivory)"/>' +
          '<circle cx="52" cy="744" r="6" fill="var(--bt-gold)"/>' +
          '<circle cx="106" cy="788" r="14" fill="var(--bt-red)"/>' +
        '</g>'
      ),

      foliageBottomRight: svgWrap(
        '<g>' +
          '<path d="M410 676 Q312 686 244 764 Q216 798 204 856 L410 856 Z" fill="var(--bt-leaf-deep)"/>' +
          '<circle cx="338" cy="744" r="16" fill="var(--bt-ivory)"/>' +
          '<circle cx="338" cy="744" r="6" fill="var(--bt-gold)"/>' +
          '<circle cx="284" cy="788" r="14" fill="var(--bt-red)"/>' +
        '</g>'
      ),

      /* 11. Babak 2: Serambi Palang Pintu (diposisikan y >= 402 agar pantun di atas leluasa) */
      palangPintuPorch: svgWrap(
        '<rect width="390" height="844" fill="var(--bt-bg)"/>' +
        '<circle cx="195" cy="212" r="126" fill="var(--bt-sun)" opacity="0.35"/>' +
        '<path d="M-10 608 Q110 556 205 586 Q306 614 400 570 L400 844 L-10 844 Z" fill="var(--bt-hill-far)" opacity="0.58"/>' +
        /* Serambi rumah Betawi */
        '<g transform="translate(46, 404)">' +
          '<path d="M0 78 L149 0 L298 78 L280 94 H18 Z" fill="var(--bt-red)"/>' +
          '<rect x="26" y="94" width="246" height="10" fill="var(--bt-title)"/>' +
          gigiBalangStrip(28, 104, 12, 20, 12, "var(--bt-gold-bright)") +
          '<rect x="44" y="104" width="14" height="148" fill="var(--bt-wood)"/>' +
          '<rect x="240" y="104" width="14" height="148" fill="var(--bt-wood)"/>' +
          '<rect x="58" y="108" width="182" height="136" fill="var(--bt-bg-deep)" opacity="0.72"/>' +
          '<rect x="18" y="250" width="262" height="18" rx="3" fill="var(--bt-wood)"/>' +
        '</g>' +
        '<path d="M-10 658 Q195 632 400 658 L400 844 L-10 844 Z" fill="var(--bt-hill-mid)"/>'
      ),

      /* 12. Sprite 2-Frame Iring-Iringan Pembawa Roti Buaya */
      rotiBuayaWalk0: svgFit(
        '<g>' +
          '<ellipse cx="48" cy="154" rx="22" ry="5" fill="#000" opacity="0.16"/>' +
          /* Roti Buaya di nampan emas */
          '<rect x="52" y="76" width="42" height="6" rx="2" fill="var(--bt-wood)"/>' +
          '<path d="M56 76 Q73 62 90 76 Z" fill="var(--bt-gold-bright)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          /* Kaki langkah A */
          '<path d="M36 120 L26 150 M48 120 L58 150" stroke="var(--bt-wood)" stroke-width="6" stroke-linecap="round"/>' +
          /* Baju Sadariah & Sarung */
          '<path d="M30 56 Q44 52 56 58 L58 122 H26 Z" fill="var(--bt-ivory)"/>' +
          '<rect x="28" y="88" width="28" height="34" fill="var(--bt-red)"/>' +
          '<circle cx="43" cy="38" r="10.5" fill="var(--bt-wood)"/>' +
          '<rect x="33" y="22" width="20" height="10" rx="2" fill="var(--bt-wood)"/>' +
        '</g>',
        "0 0 104 162"
      ),

      rotiBuayaWalk1: svgFit(
        '<g>' +
          '<ellipse cx="48" cy="154" rx="20" ry="5" fill="#000" opacity="0.16"/>' +
          '<rect x="52" y="74" width="42" height="6" rx="2" fill="var(--bt-wood)"/>' +
          '<path d="M56 74 Q73 60 90 74 Z" fill="var(--bt-gold-bright)" stroke="var(--bt-gold)" stroke-width="1.5"/>' +
          /* Kaki langkah B (merapat) */
          '<path d="M40 120 L38 150 M47 120 L49 150" stroke="var(--bt-wood)" stroke-width="6" stroke-linecap="round"/>' +
          '<path d="M30 55 Q44 51 56 57 L57 121 H27 Z" fill="var(--bt-ivory)"/>' +
          '<rect x="28" y="87" width="28" height="34" fill="var(--bt-red)"/>' +
          '<circle cx="43" cy="37" r="10.5" fill="var(--bt-wood)"/>' +
          '<rect x="33" y="21" width="20" height="10" rx="2" fill="var(--bt-wood)"/>' +
        '</g>',
        "0 0 104 162"
      ),

      /* 13. Babak 3: Bingkai Pelaminan Betawi + Manggar Samping */
      pelaminanFrame: svgWrap(
        '<defs>' +
          '<mask id="btPelaminanMask">' +
            '<rect width="390" height="844" fill="#fff"/>' +
            '<path d="M74 446 V282 Q74 174 195 174 Q316 174 316 282 V446 Z" fill="#000"/>' +
          '</mask>' +
        '</defs>' +
        '<path d="M70 446 V170 H320 V446 Z" fill="var(--bt-sky-top)" opacity="0.54"/>' +
        '<circle cx="195" cy="296" r="88" fill="var(--bt-sun)" opacity="0.68"/>' +
        '<rect width="390" height="844" fill="var(--bt-bg-deep)" mask="url(#btPelaminanMask)" opacity="0.93"/>' +
        '<path d="M74 446 V282 Q74 174 195 174 Q316 174 316 282 V446" fill="none" stroke="var(--bt-red)" stroke-width="12"/>' +
        '<path d="M66 446 V282 Q66 166 195 166 Q324 166 324 282 V446" fill="none" stroke="var(--bt-gold)" stroke-width="2.5"/>' +
        '<polygon points="175,166 195,128 215,166" fill="var(--bt-gold)"/>'
      ),

      manggarSideLeft: svgWrap(
        '<g>' +
          '<path d="M-20 844 V546 Q36 558 76 626 Q98 666 106 844 Z" fill="var(--bt-leaf-deep)"/>' +
          '<circle cx="48" cy="606" r="15" fill="var(--bt-red)"/>' +
          '<circle cx="48" cy="606" r="6" fill="var(--bt-gold-bright)"/>' +
        '</g>'
      ),

      manggarSideRight: svgWrap(
        '<g>' +
          '<path d="M410 844 V530 Q356 544 316 616 Q294 658 286 844 Z" fill="var(--bt-leaf-mid)"/>' +
          '<circle cx="342" cy="596" r="15" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="342" cy="596" r="6" fill="var(--bt-red)"/>' +
        '</g>'
      ),

      /* 14. Babak 4: Tepi Danau Setu Babakan & Pendopo Betawi */
      setuBabakanLake: svgWrap(
        '<rect width="390" height="844" fill="var(--bt-sky-bot)"/>' +
        '<circle cx="195" cy="238" r="112" fill="var(--bt-sun)" opacity="0.58"/>' +
        '<path d="M-10 472 Q104 424 210 456 Q304 484 400 442 L400 540 L-10 540 Z" fill="var(--bt-hill-far)"/>' +
        /* Danau Setu Babakan */
        '<rect x="0" y="514" width="390" height="330" fill="var(--bt-water)"/>' +
        '<path d="M42 586 H166 M218 628 H346 M72 688 H254 M136 746 H330" stroke="var(--bt-water-ripple)" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>' +
        /* Pendopo panggung di tepi Setu Babakan */
        '<g transform="translate(182, 376)">' +
          '<path d="M0 54 L94 8 L188 54 L174 66 H14 Z" fill="var(--bt-red)"/>' +
          '<rect x="18" y="66" width="152" height="8" fill="var(--bt-title)"/>' +
          gigiBalangStrip(20, 74, 7, 21, 9, "var(--bt-gold-bright)") +
          '<rect x="28" y="74" width="10" height="68" fill="var(--bt-wood)"/>' +
          '<rect x="150" y="74" width="10" height="68" fill="var(--bt-wood)"/>' +
          '<rect x="14" y="136" width="160" height="10" fill="var(--bt-wood)"/>' +
        '</g>'
      ),

      /* 15. Babak 5: Latar Halaman Betawi Penutup & Pasangan 2-Frame */
      closingBetawi: svgWrap(
        '<rect width="390" height="844" fill="var(--bt-bg)"/>' +
        '<circle cx="195" cy="194" r="96" fill="var(--bt-sun)" opacity="0.65"/>' +
        '<path d="M-10 538 Q104 490 195 524 Q290 554 400 502 L400 844 L-10 844 Z" fill="var(--bt-hill-far)" opacity="0.52"/>' +
        '<path d="M-10 610 Q195 574 400 610 L400 844 L-10 844 Z" fill="var(--bt-bg-deep)"/>'
      ),

      coupleBetawiBow0: svgFit(
        '<g>' +
          '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
          '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--bt-wood)"/>' +
          '<path d="M40 68 L50 106 L58 68 Z" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="45" cy="48" r="12.5" fill="var(--bt-wood)"/>' +
          '<rect x="33" y="28" width="24" height="12" rx="3" fill="var(--bt-red)"/>' +
          '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--bt-red)"/>' +
          '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="96" cy="52" r="12" fill="var(--bt-wood)"/>' +
          '<path d="M81 44 Q96 18 111 44 Z" fill="var(--bt-gold-bright)"/>' +
        '</g>',
        "0 0 150 188"
      ),

      coupleBetawiBow1: svgFit(
        '<g>' +
          '<ellipse cx="75" cy="176" rx="52" ry="8" fill="#000" opacity="0.14"/>' +
          '<g transform="rotate(4 45 165)">' +
            '<path d="M38 68 C24 76 20 106 20 172 H64 L60 68 Z" fill="var(--bt-wood)"/>' +
            '<path d="M40 68 L50 106 L58 68 Z" fill="var(--bt-gold-bright)"/>' +
            '<circle cx="45" cy="48" r="12.5" fill="var(--bt-wood)"/>' +
            '<rect x="33" y="28" width="24" height="12" rx="3" fill="var(--bt-red)"/>' +
          '</g>' +
          '<g transform="rotate(-4 96 165)">' +
            '<path d="M88 70 C76 78 72 110 72 172 H120 C118 110 114 78 102 70 Z" fill="var(--bt-red)"/>' +
            '<rect x="79" y="108" width="32" height="18" rx="2" fill="var(--bt-gold-bright)"/>' +
            '<circle cx="96" cy="52" r="12" fill="var(--bt-wood)"/>' +
            '<path d="M81 44 Q96 18 111 44 Z" fill="var(--bt-gold-bright)"/>' +
          '</g>' +
        '</g>',
        "0 0 150 188"
      ),

      /* 16. Transisi Global Daur Ulang (z=60..63): Pintu Jalusi Betawi + Bintang Kembang Kelapa + Melati */
      jalusiLeft: svgWrap(
        '<g>' +
          '<rect x="-24" y="-20" width="224" height="884" fill="var(--bt-door-wood)"/>' +
          '<rect x="-24" y="-20" width="224" height="884" fill="none" stroke="var(--bt-door-trim)" stroke-width="14"/>' +
          /* Kisi Jalusi khas pintu Betawi */
          '<path d="M24 110 H164 M24 140 H164 M24 170 H164 M24 200 H164 M24 230 H164 M24 260 H164 M24 290 H164 M24 320 H164" stroke="var(--bt-gold)" stroke-width="3" opacity="0.62"/>' +
          '<rect x="20" y="424" width="144" height="330" rx="6" fill="none" stroke="var(--bt-gold)" stroke-width="3" opacity="0.72"/>' +
          '<circle cx="176" cy="422" r="10" fill="var(--bt-gold-bright)"/>' +
        '</g>'
      ),

      jalusiRight: svgWrap(
        '<g>' +
          '<rect x="190" y="-20" width="224" height="884" fill="var(--bt-door-wood)"/>' +
          '<rect x="190" y="-20" width="224" height="884" fill="none" stroke="var(--bt-door-trim)" stroke-width="14"/>' +
          '<path d="M226 110 H366 M226 140 H366 M226 170 H366 M226 200 H366 M226 230 H366 M226 260 H366 M226 290 H366 M226 320 H366" stroke="var(--bt-gold)" stroke-width="3" opacity="0.62"/>' +
          '<rect x="226" y="424" width="144" height="330" rx="6" fill="none" stroke="var(--bt-gold)" stroke-width="3" opacity="0.72"/>' +
          '<circle cx="214" cy="422" r="10" fill="var(--bt-gold-bright)"/>' +
        '</g>'
      ),

      bintangBetawi: svgFit(
        '<g>' +
          '<circle cx="120" cy="120" r="88" fill="#000" opacity="0.22" transform="translate(0,6)"/>' +
          '<circle cx="120" cy="120" r="88" fill="var(--bt-red)" stroke="var(--bt-gold-bright)" stroke-width="4"/>' +
          '<polygon points="120,40 138,94 196,94 150,128 168,184 120,150 72,184 90,128 44,94 102,94" fill="var(--bt-gold-bright)"/>' +
          '<circle cx="120" cy="120" r="24" fill="var(--bt-title)" stroke="var(--bt-gold-bright)" stroke-width="3"/>' +
        '</g>',
        "0 0 240 240"
      ),

      melatiBlossom: svgFit(
        '<g>' +
          '<circle cx="20" cy="10" r="6" fill="var(--bt-ivory)"/>' +
          '<circle cx="29" cy="17" r="6" fill="var(--bt-ivory)"/>' +
          '<circle cx="25" cy="28" r="6" fill="var(--bt-ivory)"/>' +
          '<circle cx="15" cy="28" r="6" fill="var(--bt-ivory)"/>' +
          '<circle cx="11" cy="17" r="6" fill="var(--bt-ivory)"/>' +
          '<circle cx="20" cy="20" r="5" fill="var(--bt-gold)"/>' +
        '</g>',
        "0 0 40 40"
      ),

      /* 17. Kartu Ilustrasi Galeri */
      galleryCards: [
        svgWrap(
          '<rect width="300" height="400" fill="var(--bt-sky-top)"/>' +
          '<circle cx="150" cy="142" r="68" fill="var(--bt-sun)"/>' +
          '<path d="M24 234 L150 166 L276 234 Z" fill="var(--bt-red)"/>' +
          '<rect x="52" y="234" width="16" height="120" fill="var(--bt-title)"/>' +
          '<rect x="232" y="234" width="16" height="120" fill="var(--bt-title)"/>',
          "0 0 300 400"
        ),
        svgWrap(
          '<rect width="300" height="400" fill="var(--bt-bg-deep)"/>' +
          '<path d="M58 340 V192 Q58 110 150 110 Q242 110 242 192 V340 Z" fill="var(--bt-sky-top)" stroke="var(--bt-red)" stroke-width="10"/>' +
          '<path d="M122 222 C114 228 112 260 112 310 H144 L140 222 Z" fill="var(--bt-wood)"/>' +
          '<circle cx="128" cy="206" r="10" fill="var(--bt-wood)"/>' +
          '<path d="M162 224 C152 230 150 260 150 310 H184 C182 260 178 230 168 224 Z" fill="var(--bt-red)"/>' +
          '<circle cx="166" cy="208" r="9.5" fill="var(--bt-wood)"/>',
          "0 0 300 400"
        ),
        svgWrap(
          '<rect width="300" height="400" fill="var(--bt-sky-bot)"/>' +
          '<rect y="254" width="300" height="146" fill="var(--bt-water)"/>' +
          '<circle cx="104" cy="126" r="52" fill="var(--bt-sun)"/>' +
          '<path d="M120 224 L196 184 L272 224 Z" fill="var(--bt-red)"/>' +
          '<rect x="134" y="224" width="124" height="52" fill="var(--bt-wood)"/>',
          "0 0 300 400"
        ),
        svgWrap(
          '<rect width="300" height="400" fill="var(--bt-bg)"/>' +
          '<circle cx="150" cy="190" r="84" fill="var(--bt-red)" stroke="var(--bt-gold-bright)" stroke-width="4"/>' +
          '<circle cx="150" cy="190" r="32" fill="var(--bt-title)" stroke="var(--bt-gold-bright)" stroke-width="3"/>',
          "0 0 300 400"
        )
      ]
    };
})(window);
