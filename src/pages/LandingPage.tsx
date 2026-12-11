import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { EDITORIAL_ASSETS } from '../constants/assets.ts';
import type { SiteSettingsRecord, ThemeRecord } from '../types/domain.ts';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const CAPABILITIES = [
  {
    index: '01.',
    title: 'Tautan personal untuk setiap tamu',
    description:
      'Masukkan daftar tamu satu per satu atau tempel seluruh daftar sekaligus. Sistem otomatis membentuk tautan unik (?to=Nama+Tamu) lengkap dengan tombol kirim langsung ke WhatsApp.',
    detail: 'Rata-rata menghemat 3 jam persiapan distribusi undangan untuk 300+ tamu.',
  },
  {
    index: '02.',
    title: 'Konfirmasi kehadiran dan buku tamu langsung',
    description:
      'Setiap ucapan doa dan status kehadiran (Hadir, Tidak Hadir, atau Ragu) beserta jumlah tamu tercatat secara real-time dan dapat diunduh ke berkas CSV untuk tim katering maupun penerima tamu.',
    detail: 'Rekap jumlah kursi terhitung otomatis dengan pemisahan tamu terkonfirmasi.',
  },
  {
    index: '03.',
    title: 'Amplop digital & kirim kado fisik yang rapi',
    description:
      'Sajikan nomor rekening bank, e-wallet dengan tombol salin sekali ketuk, kode QRIS, hingga alamat pengiriman hadiah fisik tanpa mengganggu estetika halaman undangan.',
    detail: 'Dukungan multi-rekening dan kompresi gambar QRIS otomatis.',
  },
  {
    index: '04.',
    title: 'Kendali penuh melalui dasbor mandiri',
    description:
      'Perbarui jadwal akad, ganti tema editorial, atur urutan galeri pre-wedding, atau pilih musik latar kapan pun dibutuhkan. Setiap perubahan langsung tersinkronisasi pada tautan yang sama.',
    detail: 'Kompresi foto di sisi peramban menjaga undangan tetap ringan di jaringan seluler.',
  },
];

export default function LandingPage() {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [themes, setThemes] = useState<ThemeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [previewThemeIdx, setPreviewThemeIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/public/landing')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.settings) {
          setSettings(data.settings);
          if (data.settings.faqs?.[0]?.id) {
            setOpenFaqId(data.settings.faqs[0].id);
          }
        }
        if (Array.isArray(data.themes)) {
          setThemes(data.themes);
        }
      })
      .catch((err) => console.error('Landing fetch error:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(themes.map((t) => t.category).filter(Boolean)));
    return ['Semua', ...unique];
  }, [themes]);

  const filteredThemes = useMemo(() => {
    if (selectedCategory === 'Semua') return themes;
    return themes.filter((t) => t.category === selectedCategory);
  }, [themes, selectedCategory]);

  const activePreviewTheme = themes[previewThemeIdx] || themes[0] || null;
  const siteName = settings?.siteName || 'JIGSA TECH';
  const brandLogoUrl = settings?.logoUrl || EDITORIAL_ASSETS.brandLogo;
  const whatsappCs = settings?.whatsappCs || '6281234567890';
  const hero = settings?.heroData || {
    headline: 'Undangan pernikahan digital yang tenang, hangat, dan berkesan.',
    subheadline:
      'Dirancang seperti terbitan editorial dengan tipografi berkarakter. Kelola daftar tamu personal, pantau RSVP secara langsung, dan bagikan undangan lewat WhatsApp dalam hitungan menit.',
    ctaPrimary: 'Lihat Katalog Tema',
    ctaSecondary: 'Pesan Sekarang',
  };

  const makeOrderLink = (planName?: string) => {
    const text = planName
      ? `Halo tim ${siteName}, saya tertarik memesan undangan digital paket ${planName}. Mohon informasinya.`
      : `Halo tim ${siteName}, saya ingin berkonsultasi untuk pemesanan undangan pernikahan digital.`;
    return `https://wa.me/${whatsappCs}?text=${encodeURIComponent(text)}`;
  };

  const dashboardHref = profile
    ? profile.role === 'admin'
      ? '/admin'
      : '/dashboard'
    : '/login';

  const handleScrollToTop = () => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] overflow-x-clip">
      {/* Top Bar Contract: Responsive across mobile, tablet, and desktop */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#1C1917]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <Link
            to="/"
            onClick={handleScrollToTop}
            aria-label={`${siteName} — kembali ke paling atas`}
            className="inline-flex items-center gap-2 sm:gap-2.5 font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={brandLogoUrl}
              alt={`${siteName} logo`}
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain mix-blend-multiply shrink-0"
            />
            <span>{siteName}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm text-[#57534E]">
            <a
              href="#katalog"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Katalog Tema
            </a>
            <a
              href="#harga"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Paket Harga
            </a>
            <a
              href="#keunggulan"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Keunggulan
            </a>
            <a
              href="#faq"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Tanya Jawab
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={dashboardHref}
              className="px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium bg-[#1C1917] text-[#FAF8F5] rounded-md hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0"
            >
              {profile ? (profile.role === 'admin' ? 'Dasbor Admin' : 'Dasbor Klien') : 'Masuk Dasbor'}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#1C1917]/15 text-[#1C1917] hover:bg-[#EFEAE1] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#1C1917]/10 bg-[#FAF8F5] px-4 py-3 space-y-1">
            {[
              { href: '#katalog', label: 'Katalog Tema' },
              { href: '#harga', label: 'Paket Harga' },
              { href: '#keunggulan', label: 'Keunggulan' },
              { href: '#faq', label: 'Tanya Jawab' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-[#44403C] hover:text-[#1C1917] hover:bg-[#F2EDE4] rounded-md transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Hero Section: Asymmetric editorial split with live mobile device preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.14em] text-[#78716C]">
              SMART DIGITAL SOLUTION · Undangan Pernikahan Digital
            </p>
            <h1
              className="font-serif font-medium text-[#1C1917] leading-[1.08] tracking-tight"
              style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.85rem)' }}
            >
              {hero.headline}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-[#57534E] leading-relaxed max-w-[58ch]">
              {hero.subheadline}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <a
                href="#katalog"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-sm font-medium bg-[#1C1917] text-[#FAF8F5] rounded-md hover:bg-[#332E2A] transition-colors whitespace-nowrap"
              >
                <span>{hero.ctaPrimary}</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
              <a
                href={makeOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-sm font-medium border border-[#1C1917]/20 text-[#1C1917] rounded-md hover:border-[#1C1917] transition-colors whitespace-nowrap"
              >
                <span>{hero.ctaSecondary}</span>
              </a>
            </div>

            <div className="pt-6 sm:pt-8 border-t border-[#1C1917]/10 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg">
              <div>
                <p className="font-serif text-xl sm:text-3xl text-[#1C1917] tabular-nums">
                  {themes.length || 12} Tema
                </p>
                <p className="text-[11px] sm:text-xs text-[#78716C] mt-1">
                  Interaktif, Adat &amp; Editorial
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl text-[#1C1917] tabular-nums">
                  &lt; 2 Detik
                </p>
                <p className="text-[11px] sm:text-xs text-[#78716C] mt-1">
                  Waktu muat mobile-first
                </p>
              </div>
              <div>
                <p className="font-serif text-xl sm:text-3xl text-[#1C1917] tabular-nums">100%</p>
                <p className="text-[11px] sm:text-xs text-[#78716C] mt-1">
                  Tautan tamu personal WA
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Invitation Live Frame */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[295px] sm:max-w-[330px] rounded-[2.1rem] sm:rounded-[2.25rem] border border-[#1C1917]/15 bg-[#1C1917] p-2.5 shadow-sm">
              <div
                className="relative rounded-[1.75rem] overflow-hidden aspect-[9/16] flex flex-col justify-between"
                style={{
                  backgroundColor: activePreviewTheme?.defaultColors?.bg || '#FAF8F5',
                }}
              >
                <SafeImage
                  src={activePreviewTheme?.thumbnailUrl || EDITORIAL_ASSETS.heroCouple}
                  alt={activePreviewTheme?.name || 'Pratinjau undangan digital'}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20" />

                <div className="relative z-10 p-6 text-center text-[#FAF8F5]/90">
                  <p className="text-xs tracking-[0.2em] uppercase">Undangan Pernikahan</p>
                </div>

                <div className="relative z-10 p-6 text-center text-[#FAF8F5] space-y-3">
                  <p className="text-xs text-[#FAF8F5]/80">Kepada Yth. Bapak/Ibu/Saudara/i</p>
                  <p className="text-sm font-medium">Budi Santoso &amp; Keluarga</p>
                  <h2 className="font-serif text-4xl font-normal tracking-tight leading-none pt-1">
                    {activePreviewTheme?.slug === 'lembah-mineral-harvestmoon'
                      ? 'Raka & Nadia'
                      : activePreviewTheme?.slug === 'cherry-grove-minecraft'
                        ? 'Raka & Nadia'
                        : activePreviewTheme?.slug === 'lembah-senja-2'
                          ? 'Bima & Saraswati'
                          : activePreviewTheme?.slug === 'lembah-senja-1'
                            ? 'Gilang & Citra'
                            : activePreviewTheme?.slug === 'keraton-senja-jawa'
                              ? 'Bagus & Sekar'
                              : activePreviewTheme?.slug === 'rumah-bapang-betawi'
                                ? 'Zaenal & Fatimah'
                                : activePreviewTheme?.slug === 'pura-senja-bali'
                                  ? 'Putu & Dewi'
                                  : activePreviewTheme?.slug === 'lentera-senja-kyoto'
                                    ? 'Kenji & Hana'
                                    : activePreviewTheme?.slug === 'alabaster-minimalist'
                                      ? 'Alya & Raka'
                                      : activePreviewTheme?.slug === 'rimba-sage'
                                        ? 'Arya & Kirana'
                                        : activePreviewTheme?.slug === 'senja-nocturne'
                                          ? 'Bagas & Laras'
                                          : 'Dimas & Nadia'}
                  </h2>
                  <p className="text-xs text-[#FAF8F5]/80">Sabtu, 19 Juni 2027</p>
                  <div className="pt-2">
                    <Link
                      to={`/${activePreviewTheme?.previewSlug || 'dimas-nadia'}?to=Budi+Santoso+%26+Keluarga`}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 text-xs font-medium bg-[#FAF8F5] text-[#1C1917] rounded-md hover:bg-[#EFEAE1] transition-colors"
                    >
                      <span>Buka Pratinjau Penuh</span>
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {themes.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 p-1 bg-[#F2EDE4] rounded-lg max-w-full sm:max-w-[380px]">
                {themes.slice(0, 4).map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewThemeIdx(idx)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      previewThemeIdx === idx
                        ? 'bg-[#FAF8F5] text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Katalog Tema */}
      <section id="katalog" className="border-t border-[#1C1917]/10 bg-[#F4F0E9]/60 py-16 sm:py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div className="space-y-3 max-w-xl">
              <p className="text-sm text-[#78716C]">Katalog Tema</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
                Pilih karakter visual yang selaras dengan suasana hari bahagia Anda
              </h2>
            </div>

            <div className="w-full lg:w-auto max-w-full overflow-x-auto no-scrollbar">
              <div className="inline-flex items-center gap-1 p-1 bg-[#E9E3D8] rounded-lg">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-[#FAF8F5] text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-4 animate-pulse">
                  <div className="aspect-[3/4] bg-[#E7E1D6] rounded-md" />
                  <div className="h-5 w-1/2 bg-[#E7E1D6] rounded" />
                  <div className="h-4 w-3/4 bg-[#E7E1D6] rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredThemes.map((theme) => (
                <article
                  key={theme.id}
                  className="group flex flex-col justify-between bg-[#FAF8F5] border border-[#1C1917]/10 rounded-md overflow-hidden"
                >
                  <div>
                    <div className="aspect-[4/5] overflow-hidden bg-[#EAE4DA]">
                      <SafeImage
                        src={theme.thumbnailUrl}
                        alt={`Tema ${theme.name}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-[#78716C]">
                        <span>{theme.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{theme.defaultFont}</span>
                      </div>
                      <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                        {theme.name}
                      </h3>
                      <p className="text-sm text-[#57534E] leading-relaxed">
                        {theme.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3 border-t border-[#1C1917]/8 mt-auto">
                    <Link
                      to={`/${theme.previewSlug || 'dimas-nadia'}?to=Tamu+Kehormatan`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1917] hover:underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>Live Preview</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                    </Link>
                    <a
                      href={makeOrderLink(`Tema ${theme.name}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap"
                    >
                      Pilih Tema Ini
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Keunggulan & Cara Kerja — Asymmetric Editorial List */}
      <section id="keunggulan" className="py-16 sm:py-20 lg:py-28 max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-sm text-[#78716C]">Keunggulan Platform</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
              Dirancang agar persiapan acara terasa lebih teratur
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              Setiap fitur dibangun berdasarkan alur kerja nyata calon pengantin dan wedding
              organizer di Indonesia—tanpa hiasan berlebihan yang memperlambat ponsel tamu.
            </p>
            <div className="pt-4">
              <div className="aspect-[4/3] rounded-md overflow-hidden border border-[#1C1917]/10">
                <SafeImage
                  src={EDITORIAL_ASSETS.heroCouple}
                  alt="Pasangan pengantin editorial"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/10">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="py-6 sm:py-8 first:pt-6 last:pb-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6"
              >
                <div className="sm:col-span-2">
                  <span className="font-serif text-2xl text-[#8C6A4A] tabular-nums">
                    {cap.index}
                  </span>
                </div>
                <div className="sm:col-span-10 space-y-2">
                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917]">{cap.title}</h3>
                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                    {cap.description}
                  </p>
                  <p className="text-xs text-[#78716C] pt-1">{cap.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Daftar Paket & Harga */}
      <section id="harga" className="border-t border-[#1C1917]/10 bg-[#F4F0E9]/60 py-16 sm:py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-xl space-y-3 mb-10 sm:mb-14">
            <p className="text-sm text-[#78716C]">Paket &amp; Harga</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
              Sekali bayar tanpa biaya tersembunyi
            </h2>
            <p className="text-sm sm:text-base text-[#57534E]">
              Pilih paket sesuai kebutuhan acara Anda. Akun dasbor langsung aktif setelah konfirmasi
              pemesanan bersama tim kami.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {(settings?.pricingPlans || []).map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between p-6 sm:p-7 rounded-md border ${
                  plan.highlighted
                    ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-[#1C1917]/12'
                }`}
              >
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p
                      className={`text-xs ${
                        plan.highlighted ? 'text-[#C9B9A6]' : 'text-[#78716C]'
                      }`}
                    >
                      {plan.audience}
                    </p>
                    <h3 className="font-serif text-3xl font-medium">{plan.name}</h3>
                  </div>

                  <div className="pb-5 border-b border-current/12">
                    <p className="font-serif text-4xl font-medium tabular-nums">
                      {formatRupiah(plan.price)}
                    </p>
                    <p
                      className={`text-xs mt-1 ${
                        plan.highlighted ? 'text-[#C9B9A6]' : 'text-[#78716C]'
                      }`}
                    >
                      {plan.duration}
                    </p>
                  </div>

                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-snug">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            plan.highlighted ? 'text-[#D6BC9B]' : 'text-[#8C6A4A]'
                          }`}
                          strokeWidth={1.75}
                        />
                        <span className={plan.highlighted ? 'text-[#EDE8DF]' : 'text-[#44403C]'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <a
                    href={makeOrderLink(plan.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      plan.highlighted
                        ? 'bg-[#FAF8F5] text-[#1C1917] hover:bg-[#EAE4DA]'
                        : 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#332E2A]'
                    }`}
                  >
                    <span>Pesan Paket {plan.name}</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 sm:py-20 lg:py-24 max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm text-[#78716C]">Tanya Jawab</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] leading-tight">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Masih memiliki pertanyaan khusus mengenai tema atau alur pemesanan? Tim kami siap
              membantu melalui WhatsApp.
            </p>
            <div className="pt-3">
              <a
                href={makeOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#8C6A4A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>Hubungi WhatsApp CS</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#1C1917]/12 border-y border-[#1C1917]/12">
            {(settings?.faqs || []).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-medium text-[#1C1917]">{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#78716C] shrink-0" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#78716C] shrink-0" strokeWidth={1.5} />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-4 sm:pr-8 text-sm text-[#57534E] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1C1917]/10 bg-[#F4F0E9]/40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3">
            <Link
              to="/"
              onClick={handleScrollToTop}
              aria-label={`${siteName} — kembali ke paling atas`}
              className="inline-flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <img
                src={brandLogoUrl}
                alt={`${siteName} logo`}
                className="w-9 h-9 object-contain mix-blend-multiply shrink-0"
              />
              <div>
                <span className="font-serif text-2xl font-semibold text-[#1C1917] leading-none block">
                  {siteName}
                </span>
                <p className="text-[11px] font-medium tracking-[0.14em] text-[#8C6A4A] mt-1">
                  SMART DIGITAL SOLUTION
                </p>
              </div>
            </Link>
            <p className="text-xs text-[#78716C] max-w-md">
              {settings?.seoDescription ||
                'Platform undangan pernikahan digital bergaya editorial dengan pengelolaan tamu dan RSVP real-time.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#57534E]">
            <a
              href={makeOrderLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>+{whatsappCs}</span>
            </a>
            {settings?.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{settings.contactEmail}</span>
              </a>
            )}
            <Link to="/login" className="hover:text-[#1C1917] transition-colors">
              Masuk Klien &amp; Admin
            </Link>
          </div>
        </div>
        <div className="border-t border-[#1C1917]/8">
          <div className="max-w-[1200px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C]">
            <span>© {new Date().getFullYear()} {siteName} · SMART DIGITAL SOLUTION</span>
            <span>{settings?.instagram || '@jigsatech.id'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
