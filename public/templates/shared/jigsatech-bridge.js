/* ============================================================================
 * JIGSA TECH — Dynamic Invitation Data & PostgreSQL RSVP Bridge
 * Hydrates the 5 GitHub templates (Keraton Jawa, Rumah Bapang Betawi,
 * Pura Senja Bali, Lentera Senja Kyoto, Alabaster Minimalist) with live
 * invitation data from Cloud SQL PostgreSQL while preserving 100% of their
 * native 2.5D multiplane stage animations, SVG art, and Web Audio music.
 * ============================================================================ */
(function (global) {
  'use strict';

  var params = new URLSearchParams(global.location.search || '');
  var slug = (params.get('slug') || '').trim();
  var guestParam = (params.get('to') || params.get('kepada') || '').trim();

  function getCachedInvitation() {
    if (!slug) return null;
    try {
      if (
        global.parent &&
        global.parent !== global &&
        global.parent.__JIGSA_INVITATION_CACHE__ &&
        global.parent.__JIGSA_INVITATION_CACHE__[slug]
      ) {
        return global.parent.__JIGSA_INVITATION_CACHE__[slug];
      }
    } catch (_err) {
      // Cross-origin fallback ignored
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    var trimmed = url.trim();
    if (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/')
    ) {
      return trimmed;
    }
    return '';
  }

  function formatIndoDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return dateStr;
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d);
    } catch (_e) {
      return dateStr;
    }
  }

  function postRsvpToServer(payload) {
    if (!slug) return Promise.resolve(null);
    return fetch('/api/public/invitations/' + encodeURIComponent(slug) + '/rsvp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.error || 'Gagal menyimpan RSVP.');
          return data.rsvp || null;
        });
      })
      .catch(function () {
        return null;
      });
  }

  var inv = getCachedInvitation();
  if (!inv) return;

  var couple = inv.coupleData || {};
  var groom = couple.groom || {};
  var bride = couple.bride || {};
  var events = Array.isArray(inv.eventsData) ? inv.eventsData : [];
  var story = Array.isArray(inv.loveStory) ? inv.loveStory : [];
  var gifts = inv.giftsData || {};
  var banks = Array.isArray(gifts.banks) ? gifts.banks : [];
  var gallery = Array.isArray(inv.gallery) ? inv.gallery : [];
  var rsvps = Array.isArray(inv.rsvps) ? inv.rsvps : [];

  var groomShort = groom.nickname || 'Mempelai Pria';
  var brideShort = bride.nickname || 'Mempelai Wanita';
  var coupleShort = groomShort + ' & ' + brideShort;

  // ==========================================================================
  // CASE 1: Minimalist Editorial Template (window.INVITATION_CONFIG)
  // ==========================================================================
  if (global.INVITATION_CONFIG) {
    var cfg = global.INVITATION_CONFIG;
    var firstEvt = events[0] || {};
    var lastEvt = events[events.length - 1] || firstEvt;
    var groomInit = groomShort.charAt(0).toUpperCase();
    var brideInit = brideShort.charAt(0).toUpperCase();

    cfg.couple = {
      monogram: groomInit + ' & ' + brideInit,
      heroPhoto: safeUrl(inv.coverImageUrl) || cfg.couple.heroPhoto,
      bride: {
        shortName: brideShort,
        fullName: bride.fullName || brideShort,
        parents:
          (bride.childOrder ? bride.childOrder + ' dari ' : 'Putri dari ') +
          (bride.fatherName || '') +
          (bride.motherName ? ' & ' + bride.motherName : ''),
        instagram: bride.instagram
          ? '@' + String(bride.instagram).replace(/^@/, '')
          : '',
        instagramUrl: bride.instagram
          ? 'https://instagram.com/' + encodeURIComponent(String(bride.instagram).replace(/^@/, ''))
          : '#',
        photo: safeUrl(bride.photoUrl) || cfg.couple.bride.photo,
      },
      groom: {
        shortName: groomShort,
        fullName: groom.fullName || groomShort,
        parents:
          (groom.childOrder ? groom.childOrder + ' dari ' : 'Putra dari ') +
          (groom.fatherName || '') +
          (groom.motherName ? ' & ' + groom.motherName : ''),
        instagram: groom.instagram
          ? '@' + String(groom.instagram).replace(/^@/, '')
          : '',
        instagramUrl: groom.instagram
          ? 'https://instagram.com/' + encodeURIComponent(String(groom.instagram).replace(/^@/, ''))
          : '#',
        photo: safeUrl(groom.photoUrl) || cfg.couple.groom.photo,
      },
    };

    if (firstEvt.date) {
      cfg.eventDateISO = firstEvt.date + 'T' + (firstEvt.startTime || '09:00') + ':00+07:00';
    }
    cfg.displayDate = couple.weddingDateLabel || formatIndoDate(firstEvt.date) || cfg.displayDate;
    cfg.city = couple.city || cfg.city;

    if (couple.openingQuote) {
      cfg.quote = {
        text: '\u201C' + couple.openingQuote + '\u201D',
        source: couple.quoteSource || '',
      };
    }

    if (events.length > 0) {
      cfg.events = events.map(function (evt) {
        return {
          title: evt.title || 'Acara Pernikahan',
          date: formatIndoDate(evt.date) || couple.weddingDateLabel || '',
          time:
            (evt.startTime || '09:00') +
            ' \u2013 ' +
            (evt.endTime || '12:00') +
            ' ' +
            (evt.timezone || 'WIB'),
          venue: evt.venueName || '',
          address: evt.address || '',
          dressCode: evt.dressCode || '',
          mapUrl: safeUrl(evt.mapsUrl) || 'https://maps.google.com',
        };
      });
    }

    cfg.calendar = {
      title: 'Pernikahan ' + coupleShort,
      location: [firstEvt.venueName, couple.city].filter(Boolean).join(', '),
      description:
        'Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Anda menghadiri hari bahagia ' +
        coupleShort +
        '.',
      startISO: firstEvt.date
        ? firstEvt.date + 'T' + (firstEvt.startTime || '09:00') + ':00+07:00'
        : cfg.calendar.startISO,
      endISO: lastEvt.date
        ? lastEvt.date + 'T' + (lastEvt.endTime || '14:00') + ':00+07:00'
        : cfg.calendar.endISO,
    };

    if (story.length > 0) {
      cfg.story = story.map(function (s) {
        return {
          year: s.year || '',
          title: s.title || '',
          description: s.description || '',
        };
      });
    }

    if (gallery.length > 0) {
      cfg.gallery = gallery.map(function (img, idx) {
        return {
          src: safeUrl(img.imageUrl) || cfg.gallery[idx % cfg.gallery.length].src,
          alt: img.caption || 'Foto prewedding ' + coupleShort,
          caption: img.caption || String(idx + 1).padStart(2, '0') + ' \u2014 Momen',
          span: idx === 0 ? 'tall' : idx === gallery.length - 1 ? 'wide' : 'normal',
        };
      });
    }

    if (banks.length > 0 || gifts.physicalAddress) {
      cfg.gifts = {
        intro: cfg.gifts.intro,
        accounts: banks.map(function (b) {
          return {
            bank: b.bankName || '',
            number: b.accountNumber || '',
            holder: b.accountHolder || '',
          };
        }),
        shipping: gifts.physicalAddress
          ? {
              recipient: gifts.recipientName || coupleShort,
              address: gifts.physicalAddress,
              phone: '',
            }
          : null,
      };
    }

    cfg.audio = {
      src: safeUrl(inv.musicUrl) || '',
      label: inv.musicTitle || 'Latar Musik',
    };

    cfg.initialWishes = rsvps.map(function (r) {
      var attLabel =
        r.attendance === 'hadir'
          ? 'Hadir'
          : r.attendance === 'tidak_hadir'
            ? 'Berhalangan'
            : 'Masih Ragu';
      return {
        id: r.id,
        name: r.guestName,
        attendance: attLabel,
        guests: r.guestCount || 0,
        message: r.message || 'Mengonfirmasi kehadiran.',
        createdAt: r.createdAt || new Date().toISOString(),
      };
    });

    // Clear stale localStorage wishes so real PostgreSQL wishes render cleanly
    try {
      global.localStorage.removeItem('undangan_minimalist_wishes_v1');
    } catch (_e) {}

    // Persist minimalist RSVP form submissions directly to PostgreSQL
    document.addEventListener('DOMContentLoaded', function () {
      var form = document.getElementById('rsvp-form');
      if (!form) return;
      form.addEventListener(
        'submit',
        function () {
          var nameInput = form.querySelector('#rsvp-name');
          var messageInput = form.querySelector('#rsvp-message');
          var guestsSelect = form.querySelector('#rsvp-guests');
          var checkedAttendance = form.querySelector('input[name="attendance"]:checked');
          var name = nameInput ? nameInput.value.trim() : '';
          var message = messageInput ? messageInput.value.trim() : '';
          var attVal = checkedAttendance ? checkedAttendance.value : 'Hadir';
          if (!name || !message) return;

          var mappedAtt =
            attVal === 'Berhalangan'
              ? 'tidak_hadir'
              : attVal === 'Hadir'
                ? 'hadir'
                : 'ragu';
          var guestCount =
            mappedAtt === 'tidak_hadir'
              ? 0
              : guestsSelect
                ? Number(guestsSelect.value) || 1
                : 1;

          postRsvpToServer({
            guestName: name,
            attendance: mappedAtt,
            guestCount: guestCount,
            message: message,
          });
        },
        true
      );
    });

    return;
  }

  // ==========================================================================
  // CASE 1B: Playable 2.5D Adventure World Templates (window.WEDDING_CONFIG)
  // Harvest Moon (Lembah Mineral), Minecraft (Cherry Grove), Lembah Senja 1 & 2
  // ==========================================================================
  if (global.WEDDING_CONFIG) {
    var wcfg = global.WEDDING_CONFIG;
    var firstW = events[0] || {};
    var lastW = events[events.length - 1] || firstW;
    var gInit = groomShort.charAt(0).toUpperCase();
    var bInit = brideShort.charAt(0).toUpperCase();

    var compactDate = wcfg.couple && wcfg.couple.dateDisplay ? wcfg.couple.dateDisplay : '';
    if (firstW.date && /^\d{4}-\d{2}-\d{2}$/.test(firstW.date)) {
      var parts = firstW.date.split('-');
      compactDate = parts[2] + ' \u00B7 ' + parts[1] + ' \u00B7 ' + parts[0].slice(2);
    }

    wcfg.couple = Object.assign({}, wcfg.couple, {
      shortName: groomShort + ' & ' + brideShort,
      initials: gInit + ' & ' + bInit,
      dateDisplay: compactDate || (wcfg.couple && wcfg.couple.dateDisplay) || '',
      dateFull:
        couple.weddingDateLabel ||
        formatIndoDate(firstW.date) ||
        (wcfg.couple && wcfg.couple.dateFull) ||
        '',
      eventIsoDate: firstW.date
        ? firstW.date + 'T' + (firstW.startTime || '08:30') + ':00+07:00'
        : wcfg.couple && wcfg.couple.eventIsoDate,
      bride: Object.assign({}, wcfg.couple && wcfg.couple.bride, {
        name: bride.fullName || brideShort,
        parents:
          (bride.childOrder ? bride.childOrder + ' dari ' : 'Putri dari ') +
          [bride.fatherName, bride.motherName].filter(Boolean).join(' & '),
        instagram: bride.instagram
          ? '@' + String(bride.instagram).replace(/^@/, '')
          : (wcfg.couple && wcfg.couple.bride && wcfg.couple.bride.instagram) || '',
      }),
      groom: Object.assign({}, wcfg.couple && wcfg.couple.groom, {
        name: groom.fullName || groomShort,
        parents:
          (groom.childOrder ? groom.childOrder + ' dari ' : 'Putra dari ') +
          [groom.fatherName, groom.motherName].filter(Boolean).join(' & '),
        instagram: groom.instagram
          ? '@' + String(groom.instagram).replace(/^@/, '')
          : (wcfg.couple && wcfg.couple.groom && wcfg.couple.groom.instagram) || '',
      }),
    });

    if (couple.openingQuote) {
      wcfg.quote = Object.assign({}, wcfg.quote, {
        translation: '\u201C' + couple.openingQuote + '\u201D',
        source: couple.quoteSource || (wcfg.quote && wcfg.quote.source) || '',
      });
    }

    if (events.length > 0) {
      wcfg.events = events.map(function (evt) {
        return {
          title: evt.title || 'Acara Pernikahan',
          date: formatIndoDate(evt.date) || couple.weddingDateLabel || '',
          time:
            (evt.startTime || '08:30') +
            ' \u2013 ' +
            (evt.endTime || '12:00') +
            ' ' +
            (evt.timezone || 'WIB'),
          place: evt.venueName || '',
          address: evt.address || '',
          mapsUrl: safeUrl(evt.mapsUrl) || 'https://maps.google.com',
        };
      });

      var dateCompactUtc = firstW.date ? firstW.date.replace(/-/g, '') : '20270214';
      var startCompact = (firstW.startTime || '08:30').replace(/:/g, '') + '00';
      var endCompact = (lastW.endTime || '14:30').replace(/:/g, '') + '00';
      wcfg.venue = Object.assign({}, wcfg.venue, {
        name: [firstW.venueName, couple.city].filter(Boolean).join(', ') || (wcfg.venue && wcfg.venue.name),
        address: firstW.address || (wcfg.venue && wcfg.venue.address) || '',
        mapsUrl: safeUrl(firstW.mapsUrl) || (wcfg.venue && wcfg.venue.mapsUrl) || 'https://maps.google.com',
        calendarTitle: 'Pernikahan ' + coupleShort,
        calendarStartUtc: dateCompactUtc + 'T' + startCompact,
        calendarEndUtc: dateCompactUtc + 'T' + endCompact,
        calendarDetails:
          'Akad Nikah & Resepsi Pernikahan ' +
          (groom.fullName || groomShort) +
          ' & ' +
          (bride.fullName || brideShort) +
          '.',
      });
    }

    if (story.length > 0 && Array.isArray(wcfg.story)) {
      var origStoryImgs = wcfg.story.map(function (s) {
        return s.image;
      });
      wcfg.story = story.map(function (s, idx) {
        return {
          chapter: s.year || 'Babak ' + (idx + 1),
          title: s.title || '',
          image: origStoryImgs[idx % Math.max(1, origStoryImgs.length)] || 'assets/story-1.webp',
          text: s.description || '',
        };
      });
    }

    if (gallery.length > 0) {
      wcfg.gallery = gallery.map(function (img, idx) {
        return {
          image:
            safeUrl(img.imageUrl) ||
            (wcfg.gallery && wcfg.gallery[idx % wcfg.gallery.length] && wcfg.gallery[idx % wcfg.gallery.length].image) ||
            '',
          caption: img.caption || 'Momen ' + coupleShort,
        };
      });
    }

    if (banks.length > 0 || gifts.physicalAddress) {
      wcfg.gifts = Object.assign({}, wcfg.gifts, {
        accounts: banks.map(function (b) {
          return {
            bank: b.bankName || '',
            number: b.accountNumber || '',
            holder: b.accountHolder ? 'a.n. ' + b.accountHolder : '',
          };
        }),
        qrisLabel: coupleShort + ' Wedding',
        shipping: gifts.physicalAddress
          ? {
              recipient: gifts.recipientName || coupleShort,
              phone: '',
              address: gifts.physicalAddress,
            }
          : wcfg.gifts && wcfg.gifts.shipping,
      });
    }

    if (rsvps.length > 0) {
      wcfg.initialWishes = rsvps
        .filter(function (r) {
          return r && r.guestName;
        })
        .map(function (r) {
          return {
            name: r.guestName,
            city:
              r.attendance === 'hadir'
                ? 'Hadir \u00B7 ' + (r.guestCount || 1) + ' Tamu'
                : r.attendance === 'tidak_hadir'
                  ? 'Berhalangan'
                  : 'Tamu Undangan',
            message: r.message || 'Mengonfirmasi kehadiran dan mendoakan yang terbaik.',
          };
        });
      try {
        global.localStorage.removeItem('hm_mineral_wishes_v1');
        global.localStorage.removeItem('mc_cherry_wishes_v1');
        global.localStorage.removeItem('lembah_senja_wishes_v1');
      } catch (_e) {}
    }

    if (safeUrl(inv.musicUrl)) {
      wcfg.musicUrl = safeUrl(inv.musicUrl);
    }

    document.title = 'The Wedding of ' + coupleShort;

    // Capture dynamic modal #rsvp-form and #wish-form submissions and persist to PostgreSQL
    document.addEventListener(
      'submit',
      function (e) {
        var form = e.target;
        if (!form || !form.id) return;

        if (form.id === 'rsvp-form') {
          var rName = document.getElementById('rsvp-name');
          var rCount = document.getElementById('rsvp-count');
          var rNote = document.getElementById('rsvp-note');
          var rChecked = form.querySelector('input[name="rsvp-status"]:checked');
          var nameVal = rName ? rName.value.trim() : '';
          if (!nameVal) return;
          var rawStatus = rChecked ? String(rChecked.value).toLowerCase() : 'hadir';
          var mappedAtt = rawStatus.includes('berhalangan') || rawStatus.includes('tidak')
            ? 'tidak_hadir'
            : rawStatus.includes('ragu')
              ? 'ragu'
              : 'hadir';
          var guestCount = mappedAtt === 'tidak_hadir' ? 0 : Math.max(1, Number(rCount ? rCount.value : 1) || 1);
          var noteVal = rNote ? rNote.value.trim() : '';

          postRsvpToServer({
            guestName: nameVal,
            attendance: mappedAtt,
            guestCount: guestCount,
            message: noteVal,
          });
        } else if (form.id === 'wish-form') {
          var wName = document.getElementById('wish-name');
          var wMsg = document.getElementById('wish-msg');
          var wn = wName ? wName.value.trim() : '';
          var wm = wMsg ? wMsg.value.trim() : '';
          if (!wn || !wm) return;

          postRsvpToServer({
            guestName: wn,
            attendance: 'hadir',
            guestCount: 1,
            message: wm,
          });
        }
      },
      true
    );

    return;
  }

  // ==========================================================================
  // CASE 2: 2.5D Multiplane Papercut Stage Templates (JW, BT, BL, SK)
  // ==========================================================================
  var stageDefs = [
    { key: 'JW', prefix: 'jw', defaultGreeting: 'Assalamu\u2019alaikum Wr. Wb.', defaultClosing: 'Matur Nuwun Sanget' },
    { key: 'BT', prefix: 'bt', defaultGreeting: 'Assalamu\u2019alaikum Wr. Wb.', defaultClosing: 'Wassalamu\u2019alaikum Wr. Wb.' },
    { key: 'BL', prefix: 'bl', defaultGreeting: 'Om Swastiastu', defaultClosing: 'Om Shanti Shanti Shanti Om' },
    { key: 'SK', prefix: 'sk', defaultGreeting: 'Assalamu\u2019alaikum Wr. Wb.', defaultClosing: 'Merupakan Kehormatan Bagi Kami' },
  ];

  var activeStage = null;
  for (var i = 0; i < stageDefs.length; i++) {
    if (global[stageDefs[i].key] && global[stageDefs[i].key].SCENE_BLOCKS) {
      activeStage = stageDefs[i];
      break;
    }
  }
  if (!activeStage) return;

  var NS = global[activeStage.key];
  var p = activeStage.prefix;

  // 1. Update cover names & subtitle immediately in DOM
  var coverNames = document.querySelectorAll('.dl-cover__names');
  if (coverNames.length >= 2) {
    coverNames[0].textContent = groomShort;
    coverNames[1].textContent = brideShort;
  }
  var coverSub = document.querySelector('.dl-cover__sub');
  if (coverSub && (couple.weddingDateLabel || couple.city)) {
    coverSub.textContent = [couple.weddingDateLabel, couple.city].filter(Boolean).join(' \u00B7 ');
  }
  document.title = 'The Wedding of ' + coupleShort;

  // 2. Hydrate NS.SCENE_BLOCKS text panels while keeping all animation timelines intact
  var eventsSummaryHtml = events
    .slice(0, 2)
    .map(function (evt) {
      return (
        '<strong>' +
        escapeHtml(evt.title) +
        ':</strong> ' +
        escapeHtml(evt.startTime || '') +
        (evt.endTime ? ' \u2013 ' + escapeHtml(evt.endTime) : '') +
        ' ' +
        escapeHtml(evt.timezone || 'WIB')
      );
    })
    .join('<br>');

  var venueLine = events[0]
    ? [events[0].venueName, couple.city].filter(Boolean).join(', ')
    : couple.city || '';

  function hydrateBlocks(blocks) {
    if (!Array.isArray(blocks)) return;
    blocks.forEach(function (block) {
      if (block.id === 'a1-title') {
        block.html =
          '<div class="' + p + '-text-panel" style="top: 80px;">' +
            '<p class="' + p + '-eyebrow">The Wedding Of</p>' +
            '<h2 class="' + p + '-display" style="font-size:42px;">' + escapeHtml(coupleShort) + '</h2>' +
            '<p class="' + p + '-quote-sm" style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;margin-top:8px;">' +
              escapeHtml(couple.city || (inv.theme && inv.theme.name) || 'Hari Bahagia Kami') +
            '</p>' +
          '</div>';
      } else if (block.id === 'a2-poem') {
        block.html =
          '<div class="' + p + '-text-panel ' + p + '-text-panel--top">' +
            '<p class="' + p + '-eyebrow">' + escapeHtml(activeStage.defaultGreeting) + '</p>' +
            '<p class="' + p + '-quote">\u201C' +
              escapeHtml(
                couple.openingQuote ||
                  'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, dua hati berjanji melangkah bersama selamanya.'
              ) +
            '\u201D</p>' +
            (couple.quoteSource
              ? '<p class="' + p + '-quote-sm">\u2014 ' + escapeHtml(couple.quoteSource) + '</p>'
              : '') +
          '</div>';
      } else if (block.id === 'a3-profile') {
        block.html =
          '<div class="' + p + '-text-panel ' + p + '-text-panel--lower">' +
            '<div class="' + p + '-couple-card">' +
              '<div>' +
                '<p class="' + p + '-eyebrow">' + escapeHtml(groom.childOrder || 'Mempelai Pria') + '</p>' +
                '<h3 class="' + p + '-person-name">' + escapeHtml(groom.fullName || groomShort) + '</h3>' +
                '<p class="' + p + '-person-parents">' +
                  escapeHtml([groom.fatherName, groom.motherName].filter(Boolean).join(' & ')) +
                '</p>' +
              '</div>' +
              '<div class="' + p + '-divider"></div>' +
              '<div>' +
                '<p class="' + p + '-eyebrow">' + escapeHtml(bride.childOrder || 'Mempelai Wanita') + '</p>' +
                '<h3 class="' + p + '-person-name">' + escapeHtml(bride.fullName || brideShort) + '</h3>' +
                '<p class="' + p + '-person-parents">' +
                  escapeHtml([bride.fatherName, bride.motherName].filter(Boolean).join(' & ')) +
                '</p>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else if (block.id === 'a4-date') {
        block.html =
          '<div class="' + p + '-text-panel" style="top: 78px;">' +
            '<span class="' + p + '-date-badge">Save The Date</span>' +
            '<h3 class="' + p + '-display" style="font-size:33px;">' +
              escapeHtml(couple.weddingDateLabel || formatIndoDate(events[0] && events[0].date) || '') +
            '</h3>' +
            '<p class="' + p + '-quote-sm" style="margin-top:10px;">' +
              eventsSummaryHtml +
              (venueLine ? '<br>' + escapeHtml(venueLine) : '') +
            '</p>' +
          '</div>';
      } else if (block.id === 'a5-menu') {
        block.html =
          '<div class="' + p + '-menu-panel">' +
            '<p class="' + p + '-eyebrow">' + escapeHtml(activeStage.defaultClosing) + '</p>' +
            '<h3 class="' + p + '-display" style="font-size:32px;">' + escapeHtml(coupleShort) + '</h3>' +
            '<p class="' + p + '-quote-sm" style="margin-top:2px;">Merupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberi doa restu.</p>' +
            '<div class="' + p + '-menu-grid">' +
              '<button type="button" class="' + p + '-menu-btn" data-modal="acara">Detail Acara</button>' +
              '<button type="button" class="' + p + '-menu-btn" data-modal="rsvp">Konfirmasi RSVP</button>' +
              '<button type="button" class="' + p + '-menu-btn" data-modal="ucapan">Doa &amp; Ucapan</button>' +
              '<button type="button" class="' + p + '-menu-btn" data-modal="galeri">Galeri</button>' +
              '<button type="button" class="' + p + '-menu-btn ' + p + '-menu-btn--wide" data-modal="kasih">Kirim Tanda Kasih</button>' +
            '</div>' +
          '</div>';
      }
      if (Array.isArray(block.children)) {
        hydrateBlocks(block.children);
      }
    });
  }

  hydrateBlocks(NS.SCENE_BLOCKS);

  // 3. Hydrate initial wishes from PostgreSQL
  var liveWishes = rsvps
    .filter(function (r) {
      return r && r.guestName;
    })
    .map(function (r) {
      return {
        name: r.guestName,
        text:
          r.message ||
          (r.attendance === 'hadir'
            ? 'InsyaAllah hadir (' + (r.guestCount || 1) + ' tamu).'
            : r.attendance === 'tidak_hadir'
              ? 'Berhalangan hadir, turut mendoakan yang terbaik.'
              : 'Masih menyesuaikan jadwal.'),
      };
    });

  if (liveWishes.length > 0) {
    NS.INITIAL_WISHES = liveWishes.slice();
  }

  // 4. Hydrate gallery cards with uploaded real photos if present
  if (gallery.length > 0 && NS.ASSETS) {
    NS.ASSETS.galleryCards = gallery.map(function (img, idx) {
      var src = safeUrl(img.imageUrl);
      var cap = escapeHtml(img.caption || 'Momen ' + (idx + 1));
      return (
        '<div style="width:100%;height:100%;position:relative;overflow:hidden;border-radius:8px;">' +
          '<img src="' + escapeHtml(src) + '" alt="' + cap + '" style="width:100%;height:100%;object-fit:cover;display:block;" />' +
        '</div>'
      );
    });
  }

  // 5. After app.js initializes, upgrade the 5 interactive modals to render real DB events, gifts, and save RSVPs to PostgreSQL
  function renderLiveModal(type) {
    if (type === 'acara') {
      var cards = events
        .map(function (evt) {
          var mapHref = safeUrl(evt.mapsUrl);
          return (
            '<div class="' + p + '-event-card">' +
              '<h4>' + escapeHtml(evt.title) + '</h4>' +
              '<p>' +
                escapeHtml(formatIndoDate(evt.date)) +
                ' \u2022 ' +
                escapeHtml(evt.startTime || '') +
                (evt.endTime ? ' \u2013 ' + escapeHtml(evt.endTime) : '') +
                ' ' +
                escapeHtml(evt.timezone || 'WIB') +
              '</p>' +
              '<p>' +
                escapeHtml([evt.venueName, evt.address].filter(Boolean).join(' \u2014 ')) +
              '</p>' +
              (mapHref
                ? '<a class="' + p + '-submit-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin-top:8px;" href="' +
                  escapeHtml(mapHref) +
                  '" target="_blank" rel="noopener noreferrer">Buka Google Maps</a>'
                : '') +
            '</div>'
          );
        })
        .join('');
      return '<h3 class="' + p + '-modal__title">Detail Acara</h3>' + cards;
    }

    if (type === 'kasih') {
      var bankCards = banks
        .map(function (b) {
          return (
            '<div class="' + p + '-bank-card">' +
              '<div><strong>' +
                escapeHtml(b.bankName) +
              '</strong><br><span style="font-size:13px;">' +
                escapeHtml(b.accountNumber) +
                ' \u2022 a.n. ' +
                escapeHtml(b.accountHolder) +
              '</span></div>' +
              '<button type="button" class="' + p + '-copy-btn" data-copy="' +
                escapeHtml(b.accountNumber) +
              '">Salin</button>' +
            '</div>'
          );
        })
        .join('');

      var qrisHtml = safeUrl(gifts.qrisUrl)
        ? '<div class="' + p + '-bank-card" style="flex-direction:column;align-items:center;gap:8px;">' +
            '<strong>QRIS Digital</strong>' +
            '<img src="' + escapeHtml(safeUrl(gifts.qrisUrl)) + '" alt="QRIS" style="max-width:180px;border-radius:8px;" />' +
          '</div>'
        : '';

      var addrHtml = gifts.physicalAddress
        ? '<div class="' + p + '-bank-card">' +
            '<div><strong>Kirim Kado Fisik</strong><br><span style="font-size:12px;">' +
              escapeHtml(gifts.recipientName || coupleShort) +
              ' \u2014 ' +
              escapeHtml(gifts.physicalAddress) +
            '</span></div>' +
            '<button type="button" class="' + p + '-copy-btn" data-copy="' +
              escapeHtml(gifts.physicalAddress) +
            '">Salin</button>' +
          '</div>'
        : '';

      return (
        '<h3 class="' + p + '-modal__title">Tanda Kasih</h3>' +
        '<p class="' + p + '-quote-sm" style="margin-top:0;margin-bottom:14px;">Kehadiran dan doa restu Anda merupakan anugerah terindah bagi kami. Apabila berkenan mengirimkan tanda kasih:</p>' +
        bankCards +
        qrisHtml +
        addrHtml +
        '<div id="' + p + '-kasih-msg"></div>'
      );
    }

    return null;
  }

  function installLiveModalEnhancer() {
    var modalBackdrop = document.getElementById(p + '-modal-backdrop');
    var modalBody = document.getElementById(p + '-modal-body');
    var stageRoot = document.getElementById(p + '-stage-root');
    if (!modalBackdrop || !modalBody || !stageRoot) return;

    function enhanceModal(type) {
      var customHtml = renderLiveModal(type);
      if (customHtml) {
        modalBody.innerHTML = customHtml;
        var copyBtns = modalBody.querySelectorAll('[data-copy]');
        copyBtns.forEach(function (btn) {
          btn.addEventListener('click', function () {
            var val = btn.getAttribute('data-copy') || '';
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(val).catch(function () {});
            }
            var km = document.getElementById(p + '-kasih-msg');
            if (km) {
              km.innerHTML =
                '<div class="' + p + '-feedback">Berhasil disalin: ' + escapeHtml(val) + '</div>';
            }
          });
        });
        return;
      }

      if (type === 'rsvp') {
        var rsvpForm = document.getElementById(p + '-rsvp-form');
        if (rsvpForm) {
          rsvpForm.addEventListener('submit', function () {
            var guestInput = document.getElementById('rsvp-name');
            var statusInput = document.getElementById('rsvp-status');
            var paxInput = document.getElementById('rsvp-pax');
            var guest = guestInput ? guestInput.value.trim() : '';
            var rawStatus = statusInput ? statusInput.value : 'hadir';
            var mappedStatus =
              rawStatus === 'tidak'
                ? 'tidak_hadir'
                : rawStatus === 'ragu'
                  ? 'ragu'
                  : 'hadir';
            var pax =
              mappedStatus === 'tidak_hadir'
                ? 0
                : Math.max(1, Number(paxInput ? paxInput.value : 1) || 1);
            if (!guest) return;
            postRsvpToServer({
              guestName: guest,
              attendance: mappedStatus,
              guestCount: pax,
              message: '',
            });
          });
        }
      }

      if (type === 'ucapan') {
        var wishForm = document.getElementById(p + '-wish-form');
        if (wishForm) {
          var wishName = document.getElementById('wish-name');
          if (wishName && guestParam && !wishName.value) {
            wishName.value = guestParam;
          }
          wishForm.addEventListener(
            'submit',
            function () {
              var wnEl = document.getElementById('wish-name');
              var wtEl = document.getElementById('wish-text');
              var wn = wnEl ? wnEl.value.trim() : '';
              var wt = wtEl ? wtEl.value.trim() : '';
              if (!wn || !wt) return;
              postRsvpToServer({
                guestName: wn,
                attendance: 'hadir',
                guestCount: 1,
                message: wt,
              });
            },
            true
          );
        }
      }
    }

    // Listen in bubble phase right after app.js opens the modal
    stageRoot.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-modal]') : null;
      if (!btn) return;
      var modalType = btn.getAttribute('data-modal');
      global.setTimeout(function () {
        enhanceModal(modalType);
      }, 0);
    });
  }

  function hydrateCustomZipTemplate() {
    var inv = getCachedInvitation();
    function applyData(data) {
      if (!data) return;
      var couple = data.coupleData || {};
      var groom = couple.groom || {};
      var bride = couple.bride || {};
      var guest = guestParam || 'Tamu Kehormatan';

      global.JIGSA_DATA = {
        slug: slug,
        guestName: guest,
        invitation: data,
        submitRsvp: postRsvpToServer,
      };

      var map = {
        'guest-name': guest,
        'groom-nickname': groom.nickname || '',
        'groom-fullname': groom.fullName || '',
        'bride-nickname': bride.nickname || '',
        'bride-fullname': bride.fullName || '',
        'couple-names':
          groom.nickname && bride.nickname ? groom.nickname + ' & ' + bride.nickname : '',
        'wedding-date': couple.weddingDateLabel || '',
        city: couple.city || '',
        quote: couple.openingQuote || '',
        'quote-source': couple.quoteSource || '',
      };

      Object.keys(map).forEach(function (key) {
        if (!map[key]) return;
        var nodes = document.querySelectorAll('[data-jigsatech="' + key + '"]');
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].textContent = map[key];
        }
      });

      if (guestParam) {
        var guestNodes = document.querySelectorAll('[data-guest-name], .guest-name-display');
        for (var g = 0; g < guestNodes.length; g++) {
          guestNodes[g].textContent = guestParam;
        }
      }

      try {
        global.dispatchEvent(
          new CustomEvent('jigsatech:ready', { detail: global.JIGSA_DATA })
        );
      } catch (_e) {
        // Ignore CustomEvent error on older browsers
      }
    }

    if (inv) {
      applyData(inv);
    } else if (slug) {
      fetch('/api/public/invitations/' + encodeURIComponent(slug))
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (payload) {
          if (payload && payload.invitation) applyData(payload.invitation);
        })
        .catch(function () {});
    }
  }

  function bootAll() {
    installLiveModalEnhancer();
    hydrateCustomZipTemplate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }
})(window);
