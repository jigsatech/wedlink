import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Copy,
  Gift,
  Instagram,
  MailOpen,
  MapPin,
  Moon,
  Pause,
  Play,
  Send,
  Sun,
  X,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage.tsx';
import { ThemeHeaderMotif, ThemeSectionDivider } from '../components/ThemeMotif.tsx';
import { InvitationAudioController } from '../lib/ambientAudio.ts';
import type { InvitationRecord, RsvpRecord, WeddingEvent } from '../types/domain.ts';

const GITHUB_ANIMATED_TEMPLATES = new Set([
  'jawa-keraton',
  'betawi-bapang',
  'bali-pura',
  'kyoto-sakura',
  'minimalist-alabaster',
  'harvestmoon-village',
  'minecraft-voxel',
  'animasi-petualangan-2',
  'animasi-petualangan-1',
]);

const ADVENTURE_HUD_TEMPLATES = new Set([
  'harvestmoon-village',
  'minecraft-voxel',
  'animasi-petualangan-2',
  'animasi-petualangan-1',
]);

const STAGE_THEME_BAR_TEMPLATES = new Set([
  'jawa-keraton',
  'betawi-bapang',
  'bali-pura',
  'kyoto-sakura',
]);

declare global {
  interface Window {
    __JIGSA_INVITATION_CACHE__?: Record<string, InvitationRecord>;
  }
}

interface ThemePalette {
  isDark: boolean;
  hasDualMode: boolean;
  dayLabel?: string;
  nightLabel?: string;
  bg: string;
  surface: string;
  cardBg: string;
  text: string;
  title: string;
  muted: string;
  accent: string;
  secondaryAccent: string;
  border: string;
  buttonBg: string;
  buttonText: string;
}

function getThemePalette(componentKey?: string, nightMode = false): ThemePalette {
  if (componentKey === 'jawa-keraton') {
    if (nightMode) {
      return {
        isDark: true,
        hasDualMode: true,
        dayLabel: 'Sogan Keraton',
        nightLabel: 'Malam Kraton',
        bg: '#1A130E',
        surface: '#241A13',
        cardBg: '#2B1F17',
        text: '#F5EAD6',
        title: '#F7D47A',
        muted: '#C7B59B',
        accent: '#DFBC7D',
        secondaryAccent: '#89A38E',
        border: 'rgba(223, 188, 125, 0.2)',
        buttonBg: '#C9953B',
        buttonText: '#1A130E',
      };
    }
    return {
      isDark: false,
      hasDualMode: true,
      dayLabel: 'Sogan Keraton',
      nightLabel: 'Malam Kraton',
      bg: '#FAF3E6',
      surface: '#EFE0C7',
      cardBg: '#FFFBF3',
      text: '#332016',
      title: '#6B3E26',
      muted: '#6E5341',
      accent: '#B8822A',
      secondaryAccent: '#4B6656',
      border: 'rgba(107, 62, 38, 0.16)',
      buttonBg: '#6B3E26',
      buttonText: '#FAF3E6',
    };
  }

  if (componentKey === 'betawi-bapang') {
    if (nightMode) {
      return {
        isDark: true,
        hasDualMode: true,
        dayLabel: 'Surya Betawi',
        nightLabel: 'Malam Batavia',
        bg: '#131F1C',
        surface: '#1A2B26',
        cardBg: '#1F332E',
        text: '#F7EFE0',
        title: '#FCE081',
        muted: '#B6C7BF',
        accent: '#E0A33A',
        secondaryAccent: '#C83E37',
        border: 'rgba(224, 163, 58, 0.22)',
        buttonBg: '#E0A33A',
        buttonText: '#131F1C',
      };
    }
    return {
      isDark: false,
      hasDualMode: true,
      dayLabel: 'Surya Betawi',
      nightLabel: 'Malam Batavia',
      bg: '#FDF6EA',
      surface: '#F2E2C7',
      cardBg: '#FFFDF8',
      text: '#3D241C',
      title: '#146356',
      muted: '#6E5448',
      accent: '#C98A24',
      secondaryAccent: '#146356',
      border: 'rgba(20, 99, 86, 0.16)',
      buttonBg: '#146356',
      buttonText: '#FDF6EA',
    };
  }

  if (componentKey === 'bali-pura') {
    if (nightMode) {
      return {
        isDark: true,
        hasDualMode: true,
        dayLabel: 'Senja Ubud',
        nightLabel: 'Purnama Nusa',
        bg: '#141D1B',
        surface: '#1D2926',
        cardBg: '#22312D',
        text: '#F6EFE2',
        title: '#F4D27A',
        muted: '#B5C2BC',
        accent: '#C99542',
        secondaryAccent: '#B5653D',
        border: 'rgba(201, 149, 66, 0.22)',
        buttonBg: '#C99542',
        buttonText: '#141D1B',
      };
    }
    return {
      isDark: false,
      hasDualMode: true,
      dayLabel: 'Senja Ubud',
      nightLabel: 'Purnama Nusa',
      bg: '#FAF4E8',
      surface: '#EFE1C8',
      cardBg: '#FFFDF7',
      text: '#3B281E',
      title: '#1F574A',
      muted: '#6D5748',
      accent: '#B8802E',
      secondaryAccent: '#B5653D',
      border: 'rgba(31, 87, 74, 0.16)',
      buttonBg: '#1F574A',
      buttonText: '#FAF4E8',
    };
  }

  if (componentKey === 'kyoto-sakura') {
    if (nightMode) {
      return {
        isDark: true,
        hasDualMode: true,
        dayLabel: 'Senja Sakura',
        nightLabel: 'Malam Indigo',
        bg: '#161724',
        surface: '#202233',
        cardBg: '#26293D',
        text: '#F7ECEA',
        title: '#F2C1BA',
        muted: '#B7B5C9',
        accent: '#E5B9A8',
        secondaryAccent: '#C65366',
        border: 'rgba(229, 185, 168, 0.2)',
        buttonBg: '#E5B9A8',
        buttonText: '#161724',
      };
    }
    return {
      isDark: false,
      hasDualMode: true,
      dayLabel: 'Senja Sakura',
      nightLabel: 'Malam Indigo',
      bg: '#FDF2F0',
      surface: '#F4D9D4',
      cardBg: '#FFFBF9',
      text: '#472329',
      title: '#9B2C3E',
      muted: '#7D5158',
      accent: '#B67754',
      secondaryAccent: '#9B2C3E',
      border: 'rgba(155, 44, 62, 0.15)',
      buttonBg: '#9B2C3E',
      buttonText: '#FDF2F0',
    };
  }

  if (componentKey === 'minimalist-alabaster') {
    return {
      isDark: false,
      hasDualMode: false,
      bg: '#FAF8F5',
      surface: '#F2EDE6',
      cardBg: '#FFFFFF',
      text: '#23201C',
      title: '#23201C',
      muted: '#6E685F',
      accent: '#9A8470',
      secondaryAccent: '#6B7463',
      border: 'rgba(35, 32, 28, 0.11)',
      buttonBg: '#23201C',
      buttonText: '#FAF8F5',
    };
  }

  if (componentKey === 'sage-botanical') {
    return {
      isDark: false,
      hasDualMode: false,
      bg: '#F4F6F2',
      surface: '#E9EFE6',
      cardBg: '#FAFBF9',
      text: '#1C2920',
      title: '#1C2920',
      muted: '#526357',
      accent: '#3E5C47',
      secondaryAccent: '#3E5C47',
      border: 'rgba(28, 41, 32, 0.12)',
      buttonBg: '#273C2E',
      buttonText: '#F4F6F2',
    };
  }
  if (componentKey === 'obsidian-evening') {
    return {
      isDark: true,
      hasDualMode: false,
      bg: '#151412',
      surface: '#1E1C19',
      cardBg: '#211F1B',
      text: '#F5F1E8',
      title: '#F5F1E8',
      muted: '#B5ACA0',
      accent: '#CFAF7D',
      secondaryAccent: '#CFAF7D',
      border: 'rgba(245, 241, 232, 0.14)',
      buttonBg: '#E6D5B8',
      buttonText: '#151412',
    };
  }
  return {
    isDark: false,
    hasDualMode: false,
    bg: '#FAF8F5',
    surface: '#F2EDE4',
    cardBg: '#FFFFFF',
    text: '#1C1917',
    title: '#1C1917',
    muted: '#655E57',
    accent: '#8C6A4A',
    secondaryAccent: '#8C6A4A',
    border: 'rgba(28, 25, 23, 0.12)',
    buttonBg: '#1C1917',
    buttonText: '#FAF8F5',
  };
}

function buildGoogleCalendarUrl(event: WeddingEvent, coupleLabel: string): string {
  const dateCompact = (event.date || '2027-06-19').replace(/-/g, '');
  const startCompact = (event.startTime || '09:00').replace(/:/g, '') + '00';
  const endCompact = (event.endTime || '12:00').replace(/:/g, '') + '00';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.title} — Pernikahan ${coupleLabel}`,
    dates: `${dateCompact}T${startCompact}/${dateCompact}T${endCompact}`,
    details: `Undangan pernikahan ${coupleLabel} di ${event.venueName}.`,
    location: `${event.venueName}, ${event.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function formatEventDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export default function InvitationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const guestParam = searchParams.get('to') || '';

  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundMsg, setNotFoundMsg] = useState('');
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<{ url: string; caption: string } | null>(null);

  // RSVP form state
  const [guestName, setGuestName] = useState(guestParam);
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState('');
  const [rsvpError, setRsvpError] = useState('');

  // Countdown state
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const audioRef = useRef<InvitationAudioController | null>(null);

  useEffect(() => {
    setGuestName(guestParam);
  }, [guestParam]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFoundMsg('');
    fetch(`/api/public/invitations/${encodeURIComponent(slug || '')}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Undangan tidak ditemukan.');
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        setInvitation(data.invitation);
        setRsvps(data.invitation.rsvps || []);
      })
      .catch((err) => {
        if (!active) return;
        setNotFoundMsg(err instanceof Error ? err.message : 'Undangan tidak ditemukan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const controller = new InvitationAudioController();
    audioRef.current = controller;
    return () => {
      controller.dispose();
    };
  }, []);

  useEffect(() => {
    if (invitation?.musicUrl && audioRef.current) {
      audioRef.current.setSource(invitation.musicUrl);
    }
  }, [invitation?.musicUrl]);

  const targetDateMs = useMemo(() => {
    const first = invitation?.eventsData?.[0];
    if (!first?.date) return Date.now() + 1000 * 60 * 60 * 24 * 60;
    const d = new Date(`${first.date}T${first.startTime || '08:00'}:00`);
    return Number.isNaN(d.getTime()) ? Date.now() + 1000 * 60 * 60 * 24 * 60 : d.getTime();
  }, [invitation]);

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, targetDateMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, minutes, seconds });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetDateMs]);

  const handleOpenInvitation = async () => {
    setIsOpened(true);
    if (invitation?.sectionConfig?.showMusic !== false && audioRef.current) {
      const ok = await audioRef.current.play();
      setIsPlaying(ok);
    }
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.stop();
      setIsPlaying(false);
    } else {
      const ok = await audioRef.current.play();
      setIsPlaying(ok);
    }
  };

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Fallback silent
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitation) return;
    setRsvpError('');
    setRsvpFeedback('');
    setRsvpSubmitting(true);
    try {
      const res = await fetch(`/api/public/invitations/${encodeURIComponent(invitation.slug)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          attendance,
          guestCount: attendance === 'tidak_hadir' ? 0 : guestCount,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengirim konfirmasi.');
      }
      setRsvps((prev) => [data.rsvp, ...prev]);
      setMessage('');
      setRsvpFeedback('Terima kasih. Konfirmasi kehadiran dan ucapan Anda telah tercatat.');
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Gagal mengirim ucapan.');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <p className="font-serif text-2xl text-[#1C1917]">Memuat undangan...</p>
          <p className="text-xs text-[#78716C]">Menyiapkan halaman untuk Anda</p>
        </div>
      </div>
    );
  }

  if (notFoundMsg || !invitation) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-5 p-8 border border-[#1C1917]/12 rounded-md bg-white">
          <h1 className="font-serif text-3xl">Undangan Tidak Tersedia</h1>
          <p className="text-sm text-[#57534E]">
            {notFoundMsg || 'Tautan undangan yang Anda tuju belum aktif atau tidak ditemukan.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-[#1C1917] text-[#FAF8F5] rounded-md hover:bg-[#332E2A] transition-colors"
          >
            Kembali ke JIGSA TECH
          </Link>
        </div>
      </div>
    );
  }

  const componentKey = invitation.theme?.componentKey;
  const isCustomZipTemplate = Boolean(componentKey && componentKey.startsWith('custom:'));
  const isBuiltInTemplate = Boolean(componentKey && GITHUB_ANIMATED_TEMPLATES.has(componentKey));

  // Render built-in animated templates OR Admin-uploaded custom ZIP templates
  // hydrated dynamically with this invitation's live database data.
  if (componentKey && (isBuiltInTemplate || isCustomZipTemplate)) {
    window.__JIGSA_INVITATION_CACHE__ = window.__JIGSA_INVITATION_CACHE__ || {};
    window.__JIGSA_INVITATION_CACHE__[invitation.slug] = invitation;

    const query = new URLSearchParams({ slug: invitation.slug });
    if (guestParam) query.set('to', guestParam);

    const customSlug = isCustomZipTemplate
      ? componentKey.slice('custom:'.length) || invitation.theme?.slug || ''
      : '';
    const iframeSrc = isCustomZipTemplate
      ? `/uploaded-templates/${encodeURIComponent(customSlug)}/index.html?${query.toString()}`
      : `/templates/${componentKey}/index.html?${query.toString()}`;

    const backBtnPosition = ADVENTURE_HUD_TEMPLATES.has(componentKey)
      ? 'top-[104px] left-3 sm:top-16 sm:left-3'
      : STAGE_THEME_BAR_TEMPLATES.has(componentKey)
        ? 'top-14 left-3 sm:top-4 sm:left-4'
        : 'top-3 left-3 sm:top-4 sm:left-4';

    return (
      <div className="fixed inset-0 w-full h-dvh bg-[#110F0E] overflow-hidden">
        <iframe
          key={`${componentKey}:${invitation.slug}:${guestParam}`}
          src={iframeSrc}
          title={`Undangan ${invitation.coupleData.groom.nickname} & ${invitation.coupleData.bride.nickname}`}
          className="w-full h-full border-0 block"
          allow="autoplay; clipboard-write"
        />
        <Link
          to="/"
          aria-label="Kembali ke JIGSA TECH"
          title="Kembali ke JIGSA TECH"
          className={`fixed z-50 h-8 px-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white/90 text-xs font-medium backdrop-blur-md border border-white/15 transition-colors ${backBtnPosition}`}
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">JIGSA TECH</span>
        </Link>
      </div>
    );
  }

  const palette = getThemePalette(componentKey, nightMode);
  const { coupleData, eventsData, loveStory, giftsData, sectionConfig } = invitation;
  const coupleShort = `${coupleData.groom.nickname} & ${coupleData.bride.nickname}`;
  const coverImage = invitation.coverImageUrl || invitation.theme?.thumbnailUrl;

  // Full-screen Cover Envelope before opening
  if (!isOpened) {
    return (
      <div
        className="min-h-dvh flex items-center justify-center relative overflow-hidden"
        style={{ backgroundColor: palette.bg, color: '#FAF8F5' }}
      >
        <SafeImage
          src={coverImage}
          alt={`Undangan ${coupleShort}`}
          className="absolute inset-0 w-full h-full object-cover"
          dark
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />

        <div className="relative z-10 w-full max-w-md mx-auto px-5 sm:px-6 py-8 sm:py-12 min-h-dvh flex flex-col justify-between text-center">
          <div className="space-y-2 pt-2 sm:pt-4">
            <p className="text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#FAF8F5]/80">
              Undangan Pernikahan
            </p>
            <p className="text-xs text-[#FAF8F5]/70">{coupleData.city}</p>
          </div>

          <div className="space-y-5 sm:space-y-6 my-auto py-6 sm:py-8">
            <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight leading-none text-[#FAF8F5]">
              {coupleData.groom.nickname}
              <span className="block font-serif italic text-2xl sm:text-4xl my-2 opacity-80">
                &amp;
              </span>
              {coupleData.bride.nickname}
            </h1>
            <p className="text-xs sm:text-sm text-[#FAF8F5]/85">{coupleData.weddingDateLabel}</p>
          </div>

          <div className="space-y-4 sm:space-y-5 pb-3 sm:pb-4">
            <div className="space-y-1.5 border-y border-white/20 py-3.5 sm:py-4">
              <p className="text-xs text-[#FAF8F5]/75">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <p className="font-serif text-xl sm:text-2xl text-[#FAF8F5]">
                {guestParam || 'Tamu Kehormatan'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenInvitation}
              className="w-full min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2.5 text-sm font-medium bg-[#FAF8F5] text-[#1C1917] rounded-md hover:bg-[#EFEAE1] transition-colors"
            >
              <MailOpen className="w-4 h-4" strokeWidth={1.5} />
              <span>Buka Undangan</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-dvh transition-colors duration-300 overflow-x-clip"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Mobile-First Editorial Centered Column (full-width on mobile, framed column on tablet/desktop) */}
      <main
        className="w-full max-w-[540px] md:max-w-[580px] mx-auto min-h-dvh sm:border-x"
        style={{ borderColor: palette.border }}
      >
        {/* Hero Editorial Header */}
        <section className="relative">
          <div className="aspect-[4/5] w-full overflow-hidden relative">
            <SafeImage
              src={coverImage}
              alt={`Foto sampul ${coupleShort}`}
              className="w-full h-full object-cover"
              dark={palette.isDark}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9 text-[#FAF8F5] space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#FAF8F5]/80">
                The Wedding of
              </p>
              <h1 className="font-serif text-5xl font-normal tracking-tight leading-none">
                {coupleShort}
              </h1>
              <p className="text-sm text-[#FAF8F5]/85 pt-1">
                {coupleData.weddingDateLabel} · {coupleData.city}
              </p>
            </div>
          </div>

          {/* Architectural Papercut Trim & Quote Block */}
          <ThemeHeaderMotif
            componentKey={componentKey}
            accentColor={palette.accent}
            secondaryColor={palette.secondaryAccent}
          />
          {coupleData.openingQuote && (
            <div
              className="px-7 sm:px-10 py-10 text-center space-y-4 border-b"
              style={{ borderColor: palette.border }}
            >
              {guestParam && (
                <p className="text-xs" style={{ color: palette.muted }}>
                  Kepada Yth. <span style={{ color: palette.text }}>{guestParam}</span>
                </p>
              )}
              <blockquote
                className="font-serif italic text-xl sm:text-2xl leading-relaxed"
                style={{ color: palette.title }}
              >
                &ldquo;{coupleData.openingQuote}&rdquo;
              </blockquote>
              {coupleData.quoteSource && (
                <p className="text-xs tracking-wide" style={{ color: palette.muted }}>
                  — {coupleData.quoteSource}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Profil Mempelai */}
        {sectionConfig?.showCouple !== false && (
          <section
            className="px-7 sm:px-10 py-14 space-y-12 border-b"
            style={{ borderColor: palette.border }}
          >
            <div className="text-center space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                Mempelai
              </p>
              <h2
                className="font-serif text-3xl sm:text-4xl font-normal"
                style={{ color: palette.title }}
              >
                Dua Hati, Satu Langkah
              </h2>
              <ThemeSectionDivider
                componentKey={componentKey}
                accentColor={palette.accent}
              />
            </div>

            <div className="space-y-10">
              {[coupleData.groom, coupleData.bride].map((person, idx) => (
                <div key={idx} className="text-center space-y-4">
                  <div
                    className="w-44 h-44 mx-auto rounded-full overflow-hidden border p-1.5"
                    style={{ borderColor: palette.border }}
                  >
                    <SafeImage
                      src={person.photoUrl}
                      alt={person.fullName}
                      className="w-full h-full object-cover rounded-full"
                      dark={palette.isDark}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-3xl font-normal">{person.fullName}</h3>
                    <p className="text-xs" style={{ color: palette.muted }}>
                      {person.childOrder}
                    </p>
                    <p className="text-sm">
                      {person.fatherName} &amp; {person.motherName}
                    </p>
                    {person.instagram && (
                      <a
                        href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs pt-1 hover:underline underline-offset-4"
                        style={{ color: palette.accent }}
                      >
                        <Instagram className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>@{person.instagram.replace(/^@/, '')}</span>
                      </a>
                    )}
                  </div>
                  {idx === 0 && (
                    <div
                      className="font-serif italic text-3xl pt-4"
                      style={{ color: palette.accent }}
                    >
                      &amp;
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Countdown */}
        {sectionConfig?.showCountdown !== false && (
          <section
            className="px-5 sm:px-10 py-10 sm:py-12 border-b text-center space-y-5 sm:space-y-6"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
              Menuju Hari Bahagia
            </p>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: 'Hari', value: countdown.days },
                { label: 'Jam', value: countdown.hours },
                { label: 'Menit', value: countdown.minutes },
                { label: 'Detik', value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="py-3 sm:py-4 px-1.5 sm:px-2 rounded-md border"
                  style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
                >
                  <p className="font-serif text-2xl sm:text-4xl tabular-nums leading-none">
                    {String(item.value).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] sm:text-[11px] mt-1.5" style={{ color: palette.muted }}>
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Detail Acara */}
        {sectionConfig?.showEvents !== false && eventsData.length > 0 && (
          <section
            className="px-7 sm:px-10 py-14 space-y-8 border-b"
            style={{ borderColor: palette.border }}
          >
            <div className="text-center space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                Rangkaian Acara
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">Waktu &amp; Lokasi</h2>
            </div>

            <div className="space-y-6">
              {eventsData.map((evt) => (
                <div
                  key={evt.id}
                  className="p-6 sm:p-7 rounded-md border space-y-4"
                  style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
                >
                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl font-medium">{evt.title}</h3>
                    <p className="text-sm font-medium" style={{ color: palette.accent }}>
                      {formatEventDate(evt.date)}
                    </p>
                    <p className="text-sm tabular-nums" style={{ color: palette.muted }}>
                      Pukul {evt.startTime} – {evt.endTime} {evt.timezone || 'WIB'}
                    </p>
                  </div>

                  <div className="pt-3 border-t space-y-1" style={{ borderColor: palette.border }}>
                    <p className="text-sm font-medium">{evt.venueName}</p>
                    <p className="text-xs leading-relaxed" style={{ color: palette.muted }}>
                      {evt.address}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {evt.mapsUrl && (
                      <a
                        href={evt.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-[140px] min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-medium rounded-md transition-opacity hover:opacity-90"
                        style={{ backgroundColor: palette.buttonBg, color: palette.buttonText }}
                      >
                        <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Buka Google Maps</span>
                      </a>
                    )}
                    <a
                      href={buildGoogleCalendarUrl(evt, coupleShort)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] min-h-[44px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-xs font-medium rounded-md border transition-colors"
                      style={{ borderColor: palette.border, color: palette.text }}
                    >
                      <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Simpan Kalender</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Love Story */}
        {sectionConfig?.showLoveStory !== false && loveStory.length > 0 && (
          <section
            className="px-7 sm:px-10 py-14 space-y-8 border-b"
            style={{ borderColor: palette.border }}
          >
            <div className="text-center space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                Kisah Kami
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">Perjalanan Cinta</h2>
            </div>

            <div className="divide-y" style={{ borderColor: palette.border }}>
              {loveStory.map((item) => (
                <div
                  key={item.id}
                  className="py-6 first:pt-0 last:pb-0 space-y-2"
                  style={{ borderColor: palette.border }}
                >
                  <p className="font-mono text-xs tabular-nums" style={{ color: palette.accent }}>
                    {item.year}
                  </p>
                  <h3 className="font-serif text-2xl font-normal">{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Galeri Foto */}
        {sectionConfig?.showGallery !== false && (invitation.gallery?.length ?? 0) > 0 && (
          <section
            className="px-7 sm:px-10 py-14 space-y-8 border-b"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="text-center space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                Galeri
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">Momen Terabadikan</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {invitation.gallery!.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxUrl({ url: img.imageUrl, caption: img.caption })}
                  className={`group relative overflow-hidden rounded-md border text-left ${
                    idx % 3 === 0 ? 'col-span-2 aspect-[4/3]' : 'aspect-[3/4]'
                  }`}
                  style={{ borderColor: palette.border }}
                >
                  <SafeImage
                    src={img.imageUrl}
                    alt={img.caption || `Foto galeri ${idx + 1}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    dark={palette.isDark}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Amplop Digital (Wedding Gift) */}
        {sectionConfig?.showGifts !== false &&
          ((giftsData?.banks?.length ?? 0) > 0 || giftsData?.qrisUrl || giftsData?.physicalAddress) && (
            <section
              className="px-7 sm:px-10 py-14 space-y-8 border-b"
              style={{ borderColor: palette.border }}
            >
              <div className="text-center space-y-2">
                <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                  Tanda Kasih
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal">Amplop Digital</h2>
                <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                  Doa restu Anda merupakan karunia terindah bagi kami. Namun jika berkenan memberi
                  tanda kasih, dapat disampaikan melalui informasi berikut.
                </p>
              </div>

              <div className="space-y-4">
                {(giftsData.banks || []).map((bank) => (
                  <div
                    key={bank.id}
                    className="p-5 rounded-md border flex items-center justify-between gap-4"
                    style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-medium" style={{ color: palette.muted }}>
                        {bank.bankName}
                      </p>
                      <p className="font-mono text-base sm:text-lg font-medium tracking-wider tabular-nums">
                        {bank.accountNumber}
                      </p>
                      <p className="text-xs truncate" style={{ color: palette.muted }}>
                        a.n. {bank.accountHolder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(bank.id, bank.accountNumber)}
                      className="min-h-[44px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-medium rounded-md border shrink-0 transition-colors"
                      style={{ borderColor: palette.border }}
                    >
                      {copiedId === bank.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}

                {giftsData.qrisUrl && (
                  <div
                    className="p-6 rounded-md border text-center space-y-3"
                    style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
                  >
                    <p className="text-xs font-medium" style={{ color: palette.muted }}>
                      Pindai Kode QRIS
                    </p>
                    <div className="max-w-[220px] mx-auto rounded overflow-hidden">
                      <SafeImage
                        src={giftsData.qrisUrl}
                        alt="Kode QRIS Amplop Digital"
                        className="w-full h-auto object-contain"
                        dark={palette.isDark}
                      />
                    </div>
                  </div>
                )}

                {giftsData.physicalAddress && (
                  <div
                    className="p-5 rounded-md border space-y-3"
                    style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium" style={{ color: palette.muted }}>
                      <Gift className="w-4 h-4" strokeWidth={1.5} />
                      <span>Pengiriman Kado Fisik</span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{giftsData.recipientName || coupleShort}</p>
                      <p className="text-xs leading-relaxed" style={{ color: palette.muted }}>
                        {giftsData.physicalAddress}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('physical', giftsData.physicalAddress)}
                      className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-medium rounded-md border"
                      style={{ borderColor: palette.border }}
                    >
                      {copiedId === 'physical' ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Alamat Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Salin Alamat</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}

        {/* RSVP & Buku Tamu */}
        {sectionConfig?.showRsvp !== false && (
          <section className="px-7 sm:px-10 py-14 space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase" style={{ color: palette.muted }}>
                Konfirmasi &amp; Doa
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">RSVP &amp; Buku Tamu</h2>
            </div>

            <form
              onSubmit={handleRsvpSubmit}
              className="p-6 rounded-md border space-y-4"
              style={{ backgroundColor: palette.cardBg, borderColor: palette.border }}
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                  Nama Anda
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Tulis nama lengkap Anda"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-md border bg-transparent focus:outline-none"
                  style={{ borderColor: palette.border }}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                  Konfirmasi Kehadiran
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'hadir', label: 'Hadir' },
                    { value: 'tidak_hadir', label: 'Berhalangan' },
                    { value: 'ragu', label: 'Masih Ragu' },
                  ].map((opt) => {
                    const active = attendance === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setAttendance(opt.value as 'hadir' | 'tidak_hadir' | 'ragu')
                        }
                        className="min-h-[44px] px-2 py-2 text-xs font-medium rounded-md border transition-colors"
                        style={{
                          backgroundColor: active ? palette.buttonBg : 'transparent',
                          color: active ? palette.buttonText : palette.text,
                          borderColor: active ? palette.buttonBg : palette.border,
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {attendance !== 'tidak_hadir' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                    Jumlah Tamu
                  </label>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-md border bg-transparent focus:outline-none tabular-nums"
                    style={{ borderColor: palette.border, color: palette.text }}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n} style={{ color: '#1C1917' }}>
                        {n} Orang
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-medium" style={{ color: palette.muted }}>
                  Ucapan &amp; Doa
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan doa terbaik untuk kedua mempelai..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border bg-transparent focus:outline-none resize-none"
                  style={{ borderColor: palette.border }}
                />
              </div>

              {rsvpError && <p className="text-xs text-[#DC2626]">{rsvpError}</p>}
              {rsvpFeedback && (
                <p className="text-xs" style={{ color: palette.accent }}>
                  {rsvpFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={rsvpSubmitting}
                className="w-full min-h-[46px] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-sm font-medium rounded-md transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: palette.buttonBg, color: palette.buttonText }}
              >
                <Send className="w-4 h-4" strokeWidth={1.5} />
                <span>{rsvpSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}</span>
              </button>
            </form>

            {/* Live Wishes Feed */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs" style={{ color: palette.muted }}>
                <span>Ucapan Tamu</span>
                <span className="tabular-nums">{rsvps.length} kiriman</span>
              </div>

              {rsvps.length === 0 ? (
                <p className="text-sm text-center py-6" style={{ color: palette.muted }}>
                  Jadilah yang pertama menuliskan doa restu untuk kedua mempelai.
                </p>
              ) : (
                <div className="divide-y" style={{ borderColor: palette.border }}>
                  {rsvps.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 space-y-1.5"
                      style={{ borderColor: palette.border }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium">{item.guestName}</p>
                        <span className="text-[11px]" style={{ color: palette.muted }}>
                          {item.attendance === 'hadir'
                            ? `Hadir · ${item.guestCount} orang`
                            : item.attendance === 'tidak_hadir'
                              ? 'Berhalangan'
                              : 'Masih Ragu'}
                        </span>
                      </div>
                      {item.message && (
                        <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                          {item.message}
                        </p>
                      )}
                      <p className="text-[11px] opacity-65">
                        {formatRelativeDate(item.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Closing Footer */}
        <footer
          className="px-7 sm:px-10 py-14 text-center space-y-4 border-t"
          style={{ borderColor: palette.border }}
        >
          <p className="text-xs leading-relaxed" style={{ color: palette.muted }}>
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
            berkenan hadir untuk memberikan doa restu.
          </p>
          <p className="font-serif text-3xl">{coupleShort}</p>
          <div className="pt-4">
            <Link
              to="/"
              className="text-[11px] hover:underline underline-offset-4"
              style={{ color: palette.muted }}
            >
              Dibuat oleh JIGSA TECH · SMART DIGITAL SOLUTION
            </Link>
          </div>
        </footer>
      </main>

      {/* Floating Ambiance & Music Controls */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        {palette.hasDualMode && (
          <button
            type="button"
            onClick={() => setNightMode((v) => !v)}
            aria-label={nightMode ? `Ubah ke mode ${palette.dayLabel}` : `Ubah ke mode ${palette.nightLabel}`}
            title={nightMode ? palette.dayLabel : palette.nightLabel}
            className="w-11 h-11 rounded-full flex items-center justify-center border shadow-sm transition-transform hover:scale-105"
            style={{
              backgroundColor: palette.cardBg,
              color: palette.text,
              borderColor: palette.border,
            }}
          >
            {nightMode ? (
              <Sun className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        )}

        {sectionConfig?.showMusic !== false && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
            title={invitation.musicTitle || 'Musik Latar'}
            className="w-11 h-11 rounded-full flex items-center justify-center border shadow-sm transition-transform hover:scale-105"
            style={{
              backgroundColor: palette.buttonBg,
              color: palette.buttonText,
              borderColor: palette.border,
            }}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Play className="w-4 h-4 ml-0.5" strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      {/* Gallery Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
            aria-label="Tutup pratinjau foto"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div
            className="max-w-2xl w-full space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxUrl.url}
              alt={lightboxUrl.caption || 'Foto galeri'}
              referrerPolicy="no-referrer"
              className="max-h-[78dvh] max-w-full mx-auto rounded-md object-contain"
            />
            {lightboxUrl.caption && (
              <p className="text-sm text-white/80">{lightboxUrl.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
