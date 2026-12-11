import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Music,
  Palette,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { DashboardShell, type NavItem } from '../components/DashboardShell.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { uploadAudioFile, uploadCompressedImage } from '../lib/mediaUpload.ts';
import { DEFAULT_MUSIC_TRACKS } from '../constants/assets.ts';
import type {
  BankAccount,
  GalleryImageRecord,
  GuestRecord,
  InvitationRecord,
  LoveStoryItem,
  RsvpRecord,
  ThemeRecord,
  WeddingEvent,
} from '../types/domain.ts';

const CLIENT_NAV: NavItem[] = [
  { id: 'overview', label: 'Beranda', icon: LayoutDashboard },
  { id: 'couple', label: 'Mempelai & Acara', icon: Heart },
  { id: 'theme', label: 'Tampilan & Tema', icon: Palette },
  { id: 'media', label: 'Galeri, Cerita & Musik', icon: ImageIcon },
  { id: 'gifts', label: 'Amplop Digital', icon: Gift },
  { id: 'guests', label: 'Buku Tamu & Link WA', icon: Users },
  { id: 'rsvps', label: 'Daftar RSVP & Ucapan', icon: MessageSquare },
];

export default function ClientDashboard() {
  const { profile, authFetch, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [invitation, setInvitation] = useState<InvitationRecord | null>(null);
  const [themes, setThemes] = useState<ThemeRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryImageRecord[]>([]);
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Guest creation states
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestGroup, setGuestGroup] = useState('Umum');
  const [bulkGuestsText, setBulkGuestsText] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [guestSearch, setGuestSearch] = useState('');

  // RSVP filter states
  const [rsvpFilter, setRsvpFilter] = useState<'all' | 'hadir' | 'tidak_hadir' | 'ragu'>('all');
  const [rsvpSearch, setRsvpSearch] = useState('');

  // Gallery caption input
  const [galleryCaption, setGalleryCaption] = useState('');

  const flashNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/client/workspace');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat data.');
      setInvitation(data.invitation);
      setThemes(data.themes || []);
      setGallery(data.invitation?.gallery || []);
      setGuests(data.guests || []);
      setRsvps(data.rsvps || []);
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal memuat dasbor.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const saveInvitation = async (partial?: Partial<InvitationRecord>) => {
    if (!invitation) return;
    setSaving(true);
    const payload = { ...invitation, ...(partial || {}) };
    try {
      const res = await authFetch('/api/client/invitation', {
        method: 'PUT',
        body: JSON.stringify({
          slug: payload.slug,
          status: payload.status,
          themeId: payload.themeId,
          coverImageUrl: payload.coverImageUrl,
          coupleData: payload.coupleData,
          eventsData: payload.eventsData,
          loveStory: payload.loveStory,
          giftsData: payload.giftsData,
          musicUrl: payload.musicUrl,
          musicTitle: payload.musicTitle,
          whatsappTemplate: payload.whatsappTemplate,
          sectionConfig: payload.sectionConfig,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan perubahan.');
      setInvitation((prev) => (prev ? { ...prev, ...data.invitation } : data.invitation));
      flashNotice('success', 'Perubahan undangan berhasil disimpan.');
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    key: string,
    onSuccess: (url: string) => void,
  ) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const url = await uploadCompressedImage(file, authFetch);
      onSuccess(url);
      flashNotice('success', 'Foto berhasil dikompresi dan diunggah.');
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleGalleryFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingKey('gallery');
    try {
      const url = await uploadCompressedImage(file, authFetch);
      const res = await authFetch('/api/client/gallery', {
        method: 'POST',
        body: JSON.stringify({ imageUrl: url, caption: galleryCaption }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambah galeri.');
      setGallery((prev) => [...prev, data.image]);
      setGalleryCaption('');
      flashNotice('success', 'Foto ditambahkan ke galeri.');
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal mengunggah galeri.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    try {
      const res = await authFetch(`/api/client/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus foto.');
      setGallery((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal menghapus foto.');
    }
  };

  const handleMusicUpload = async (file: File | undefined) => {
    if (!file || !invitation) return;
    setUploadingKey('music');
    try {
      const url = await uploadAudioFile(file, authFetch);
      const next = { ...invitation, musicUrl: url, musicTitle: file.name };
      setInvitation(next);
      await saveInvitation({ musicUrl: url, musicTitle: file.name });
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal mengunggah berkas audio.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleAddSingleGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    try {
      const res = await authFetch('/api/client/guests', {
        method: 'POST',
        body: JSON.stringify({ name: guestName, phone: guestPhone, groupName: guestGroup }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menambah tamu.');
      setGuests((prev) => [...(data.guests || []), ...prev]);
      setGuestName('');
      setGuestPhone('');
      flashNotice('success', 'Tamu berhasil ditambahkan.');
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal menambah tamu.');
    }
  };

  const handleBulkImportGuests = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkGuestsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed = lines.map((line) => {
      const [name, phone = '', groupName = 'Umum'] = line.split('|').map((s) => s.trim());
      return { name, phone, groupName: groupName || 'Umum' };
    });

    try {
      const res = await authFetch('/api/client/guests', {
        method: 'POST',
        body: JSON.stringify({ guests: parsed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengimpor daftar tamu.');
      setGuests((prev) => [...(data.guests || []), ...prev]);
      setBulkGuestsText('');
      setShowBulkModal(false);
      flashNotice('success', `${data.guests?.length || 0} tamu berhasil diimpor.`);
    } catch (err) {
      flashNotice('error', err instanceof Error ? err.message : 'Gagal mengimpor daftar tamu.');
    }
  };

  const handleMarkGuestSent = async (guest: GuestRecord, nextSent: boolean) => {
    try {
      const res = await authFetch(`/api/client/guests/${guest.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isSent: nextSent }),
      });
      if (!res.ok) return;
      setGuests((prev) => prev.map((g) => (g.id === guest.id ? { ...g, isSent: nextSent } : g)));
    } catch {
      // ignore
    }
  };

  const handleDeleteGuest = async (id: string) => {
    try {
      const res = await authFetch(`/api/client/guests/${id}`, { method: 'DELETE' });
      if (!res.ok) return;
      setGuests((prev) => prev.filter((g) => g.id !== id));
    } catch {
      // ignore
    }
  };

  const handleToggleRsvpVisibility = async (item: RsvpRecord) => {
    try {
      const res = await authFetch(`/api/client/rsvps/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isVisible: !item.isVisible }),
      });
      if (!res.ok) return;
      setRsvps((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, isVisible: !item.isVisible } : r)),
      );
    } catch {
      // ignore
    }
  };

  const handleDeleteRsvp = async (id: string) => {
    try {
      const res = await authFetch(`/api/client/rsvps/${id}`, { method: 'DELETE' });
      if (!res.ok) return;
      setRsvps((prev) => prev.filter((r) => r.id !== id));
    } catch {
      // ignore
    }
  };

  const handleExportRsvpCsv = () => {
    const header = ['Nama Tamu', 'Status Kehadiran', 'Jumlah Tamu', 'Ucapan', 'Tampil Publik', 'Tanggal'];
    const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = rsvps.map((r) => [
      escapeCell(r.guestName),
      escapeCell(
        r.attendance === 'hadir'
          ? 'Hadir'
          : r.attendance === 'tidak_hadir'
            ? 'Tidak Hadir'
            : 'Ragu',
      ),
      escapeCell(r.guestCount),
      escapeCell(r.message),
      escapeCell(r.isVisible ? 'Ya' : 'Disembunyikan'),
      escapeCell(new Date(r.createdAt).toLocaleString('id-ID')),
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rsvp-${invitation?.slug || 'undangan'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const mainInviteUrl = invitation ? `${origin}/${invitation.slug}` : '';

  const makePersonalUrl = (name: string) =>
    `${mainInviteUrl}?to=${encodeURIComponent(name)}`;

  const makeWhatsAppShareUrl = (guest: GuestRecord) => {
    if (!invitation) return '#';
    const coupleLabel = `${invitation.coupleData.groom.nickname} & ${invitation.coupleData.bride.nickname}`;
    const link = makePersonalUrl(guest.name);
    const template =
      invitation.whatsappTemplate ||
      'Yth. {nama_tamu}, kami mengundang Anda ke pernikahan {mempelai}. Buka undangan: {link_undangan}';
    const messageText = template
      .replace(/\{nama_tamu\}/g, guest.name)
      .replace(/\{mempelai\}/g, coupleLabel)
      .replace(/\{link_undangan\}/g, link);

    const normalizedPhone = guest.phone.replace(/[^0-9]/g, '');
    const waPhone = normalizedPhone.startsWith('0')
      ? `62${normalizedPhone.slice(1)}`
      : normalizedPhone;
    return waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(messageText)}`
      : `https://wa.me/?text=${encodeURIComponent(messageText)}`;
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // silent
    }
  };

  const stats = useMemo(() => {
    const attendingRows = rsvps.filter((r) => r.attendance === 'hadir');
    const attendingHeadcount = attendingRows.reduce((sum, r) => sum + (r.guestCount || 0), 0);
    const absentCount = rsvps.filter((r) => r.attendance === 'tidak_hadir').length;
    const wishesCount = rsvps.filter((r) => r.message.trim().length > 0).length;
    return {
      invitedGuests: guests.length,
      sentGuests: guests.filter((g) => g.isSent).length,
      attendingResponses: attendingRows.length,
      attendingHeadcount,
      absentCount,
      wishesCount,
    };
  }, [guests, rsvps]);

  const filteredGuests = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) => g.name.toLowerCase().includes(q) || g.groupName.toLowerCase().includes(q),
    );
  }, [guests, guestSearch]);

  const filteredRsvps = useMemo(() => {
    const q = rsvpSearch.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (rsvpFilter !== 'all' && r.attendance !== rsvpFilter) return false;
      if (q && !r.guestName.toLowerCase().includes(q) && !r.message.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rsvps, rsvpFilter, rsvpSearch]);

  if (!profile) return null;

  return (
    <DashboardShell
      areaLabel="Dasbor Klien"
      items={CLIENT_NAV}
      activeId={activeTab}
      onSelect={setActiveTab}
      profile={profile}
      onLogout={logout}
      headerAction={
        invitation ? (
          <div className="flex items-center gap-2">
            {profile.role === 'admin' && (
              <Link
                to="/admin"
                className="px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-md hover:border-neutral-400 whitespace-nowrap"
              >
                Ke Admin
              </Link>
            )}
            <Link
              to={`/${invitation.slug}?to=Tamu+Kehormatan`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 whitespace-nowrap"
            >
              <span>Lihat Undangan</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        ) : null
      }
    >
      {notice && (
        <div
          role="status"
          className={`mb-6 px-4 py-3 text-sm rounded-md border ${
            notice.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-red-50 text-red-900 border-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {loading || !invitation ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-24 bg-white border border-neutral-200 rounded-md" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white border border-neutral-200 rounded-md" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. BERANDA (OVERVIEW) */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-md p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500">
                    <span>Status Undangan</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        invitation.status === 'published'
                          ? 'text-emerald-700 font-medium'
                          : invitation.status === 'draft'
                            ? 'text-amber-700 font-medium'
                            : 'text-red-700 font-medium'
                      }
                    >
                      {invitation.status === 'published'
                        ? 'Aktif (Terpublikasi)'
                        : invitation.status === 'draft'
                          ? 'Draf (Belum Publik)'
                          : invitation.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Paket {profile.planName}</span>
                  </div>
                  <h1 className="text-xl font-semibold text-neutral-900">
                    {invitation.coupleData.groom.nickname} &amp; {invitation.coupleData.bride.nickname}
                  </h1>
                  <p className="text-xs font-mono text-neutral-600 truncate">{mainInviteUrl}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyText('main-url', mainInviteUrl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-200 bg-white text-neutral-800 rounded-md hover:border-neutral-400"
                  >
                    {copiedKey === 'main-url' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" strokeWidth={1.75} />
                        <span>Tautan Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Salin Tautan</span>
                      </>
                    )}
                  </button>

                  {(invitation.status === 'draft' || invitation.status === 'published') && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        saveInvitation({
                          status: invitation.status === 'published' ? 'draft' : 'published',
                        })
                      }
                      className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
                    >
                      {invitation.status === 'published'
                        ? 'Ubah ke Draf'
                        : 'Publikasikan Undangan'}
                    </button>
                  )}
                </div>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Total Tamu Diundang</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {stats.invitedGuests}
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {stats.sentGuests} sudah dikirim via WA
                  </p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Konfirmasi Hadir</p>
                  <p className="text-2xl font-semibold text-emerald-700 tabular-nums">
                    {stats.attendingHeadcount} Orang
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    Dari {stats.attendingResponses} respons hadir
                  </p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Tidak Hadir</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {stats.absentCount}
                  </p>
                  <p className="text-xs text-neutral-500">Tamu berhalangan hadir</p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Total Ucapan &amp; Doa</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {stats.wishesCount}
                  </p>
                  <p className="text-xs text-neutral-500">Tercatat di buku tamu</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white border border-neutral-200 rounded-md divide-y divide-neutral-200">
                <div className="px-6 py-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Langkah Persiapan</h2>
                </div>
                {[
                  {
                    title: 'Lengkapi biodata mempelai & lokasi acara',
                    desc: 'Atur nama lengkap, nama orang tua, jadwal Akad & Resepsi, serta link Google Maps.',
                    tab: 'couple',
                    cta: 'Atur Data',
                  },
                  {
                    title: 'Pilih tema editorial & foto sampul',
                    desc: `Tema aktif saat ini: ${invitation.theme?.name || 'Kala Ivory'}.`,
                    tab: 'theme',
                    cta: 'Kelola Tema',
                  },
                  {
                    title: 'Tambahkan daftar tamu & kirim lewat WhatsApp',
                    desc: 'Impor nama tamu secara massal untuk menghasilkan tautan undangan personal.',
                    tab: 'guests',
                    cta: 'Kelola Tamu',
                  },
                ].map((step) => (
                  <div
                    key={step.tab}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-neutral-900">{step.title}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">{step.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab(step.tab)}
                      className="self-start sm:self-auto px-3.5 py-1.5 text-xs font-medium border border-neutral-200 rounded-md text-neutral-700 hover:border-neutral-400 hover:text-neutral-900 whitespace-nowrap"
                    >
                      {step.cta}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. DATA MEMPELAI & ACARA */}
          {activeTab === 'couple' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Data Mempelai &amp; Acara</h1>
                  <p className="text-xs text-neutral-500">
                    Perbarui biodata kedua mempelai dan rincian jadwal pernikahan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveInvitation()}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>
              </div>

              {/* Groom & Bride Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(['groom', 'bride'] as const).map((side) => {
                  const person = invitation.coupleData[side];
                  const label = side === 'groom' ? 'Mempelai Pria' : 'Mempelai Wanita';
                  const updateSide = (field: string, value: string) => {
                    setInvitation((prev) =>
                      prev
                        ? {
                            ...prev,
                            coupleData: {
                              ...prev.coupleData,
                              [side]: { ...prev.coupleData[side], [field]: value },
                            },
                          }
                        : prev,
                    );
                  };

                  return (
                    <div
                      key={side}
                      className="bg-white border border-neutral-200 rounded-md p-6 space-y-4"
                    >
                      <h2 className="text-sm font-semibold text-neutral-900">{label}</h2>

                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full overflow-hidden border border-neutral-200 shrink-0">
                          <SafeImage
                            src={person.photoUrl}
                            alt={label}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400">
                          <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>
                            {uploadingKey === side ? 'Mengompresi...' : 'Unggah Foto'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], side, (url) =>
                                updateSide('photoUrl', url),
                              )
                            }
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs text-neutral-600">Nama Panggilan</label>
                          <input
                            type="text"
                            value={person.nickname}
                            onChange={(e) => updateSide('nickname', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-neutral-600">Instagram (tanpa @)</label>
                          <input
                            type="text"
                            value={person.instagram}
                            onChange={(e) => updateSide('instagram', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-neutral-600">Nama Lengkap &amp; Gelar</label>
                        <input
                          type="text"
                          value={person.fullName}
                          onChange={(e) => updateSide('fullName', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-neutral-600">Keterangan Urutan Anak</label>
                        <input
                          type="text"
                          value={person.childOrder}
                          onChange={(e) => updateSide('childOrder', e.target.value)}
                          placeholder="Putra pertama dari"
                          className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs text-neutral-600">Nama Ayah</label>
                          <input
                            type="text"
                            value={person.fatherName}
                            onChange={(e) => updateSide('fatherName', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-neutral-600">Nama Ibu</label>
                          <input
                            type="text"
                            value={person.motherName}
                            onChange={(e) => updateSide('motherName', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quote & Summary Date */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">Info Sampul &amp; Kutipan</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Label Tanggal di Sampul</label>
                    <input
                      type="text"
                      value={invitation.coupleData.weddingDateLabel}
                      onChange={(e) =>
                        setInvitation((prev) =>
                          prev
                            ? {
                                ...prev,
                                coupleData: { ...prev.coupleData, weddingDateLabel: e.target.value },
                              }
                            : prev,
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Kota Acara</label>
                    <input
                      type="text"
                      value={invitation.coupleData.city}
                      onChange={(e) =>
                        setInvitation((prev) =>
                          prev
                            ? { ...prev, coupleData: { ...prev.coupleData, city: e.target.value } }
                            : prev,
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-neutral-600">Kutipan Pembuka / Ayat Suci</label>
                  <textarea
                    rows={2}
                    value={invitation.coupleData.openingQuote}
                    onChange={(e) =>
                      setInvitation((prev) =>
                        prev
                          ? {
                              ...prev,
                              coupleData: { ...prev.coupleData, openingQuote: e.target.value },
                            }
                          : prev,
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-neutral-600">Sumber Kutipan</label>
                  <input
                    type="text"
                    value={invitation.coupleData.quoteSource}
                    onChange={(e) =>
                      setInvitation((prev) =>
                        prev
                          ? {
                              ...prev,
                              coupleData: { ...prev.coupleData, quoteSource: e.target.value },
                            }
                          : prev,
                      )
                    }
                    className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              {/* Events Schedule */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-neutral-900">Jadwal Acara</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const newEvent: WeddingEvent = {
                        id: `evt-${Date.now()}`,
                        title: 'Acara Tambahan',
                        date: '2027-06-19',
                        startTime: '15:00',
                        endTime: '17:00',
                        timezone: 'WIB',
                        venueName: '',
                        address: '',
                        mapsUrl: '',
                      };
                      setInvitation((prev) =>
                        prev ? { ...prev, eventsData: [...prev.eventsData, newEvent] } : prev,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:border-neutral-400"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Tambah Acara</span>
                  </button>
                </div>

                <div className="divide-y divide-neutral-200">
                  {invitation.eventsData.map((evt, idx) => {
                    const updateEvent = (field: keyof WeddingEvent, val: string) => {
                      setInvitation((prev) => {
                        if (!prev) return prev;
                        const next = [...prev.eventsData];
                        next[idx] = { ...next[idx], [field]: val };
                        return { ...prev, eventsData: next };
                      });
                    };
                    return (
                      <div key={evt.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-neutral-500">
                            Acara {idx + 1}
                          </span>
                          {invitation.eventsData.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setInvitation((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        eventsData: prev.eventsData.filter((e) => e.id !== evt.id),
                                      }
                                    : prev,
                                )
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Nama Acara</label>
                            <input
                              type="text"
                              value={evt.title}
                              onChange={(e) => updateEvent('title', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Tanggal</label>
                            <input
                              type="date"
                              value={evt.date}
                              onChange={(e) => updateEvent('date', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Jam Mulai</label>
                            <input
                              type="time"
                              value={evt.startTime}
                              onChange={(e) => updateEvent('startTime', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Jam Selesai</label>
                            <input
                              type="time"
                              value={evt.endTime}
                              onChange={(e) => updateEvent('endTime', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md tabular-nums"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Nama Tempat / Gedung</label>
                            <input
                              type="text"
                              value={evt.venueName}
                              onChange={(e) => updateEvent('venueName', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs text-neutral-600">Tautan Google Maps</label>
                            <input
                              type="url"
                              value={evt.mapsUrl}
                              onChange={(e) => updateEvent('mapsUrl', e.target.value)}
                              placeholder="https://maps.google.com/..."
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs text-neutral-600">Alamat Lengkap</label>
                          <input
                            type="text"
                            value={evt.address}
                            onChange={(e) => updateEvent('address', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. TAMPILAN & TEMA */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Tampilan &amp; Tema</h1>
                  <p className="text-xs text-neutral-500">
                    Pilih tema editorial, atur slug tautan undangan, foto sampul, dan bagian yang ditampilkan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveInvitation()}
                  className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60 whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Tampilan'}</span>
                </button>
              </div>

              {/* Theme Picker */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">Pilih Tema Undangan</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {themes.map((t) => {
                    const selected = invitation.themeId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setInvitation((prev) => (prev ? { ...prev, themeId: t.id, theme: t } : prev))
                        }
                        className={`text-left rounded-md border overflow-hidden transition-colors ${
                          selected
                            ? 'border-neutral-900 ring-1 ring-neutral-900'
                            : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-neutral-100 overflow-hidden">
                          <SafeImage
                            src={t.thumbnailUrl}
                            alt={t.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3.5 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-neutral-900">{t.name}</p>
                            {selected && (
                              <span className="text-xs font-medium text-emerald-700">Dipilih</span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-500">
                            {t.category} · {t.defaultFont}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slug & Cover Image */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Tautan URL (Slug)</h2>
                  <div className="space-y-1.5">
                    <label className="text-xs text-neutral-600">Slug Undangan</label>
                    <div className="flex items-center border border-neutral-200 rounded-md overflow-hidden">
                      <span className="px-2.5 sm:px-3 py-2 text-xs text-neutral-500 bg-neutral-50 border-r border-neutral-200 truncate max-w-[110px] sm:max-w-[180px]">
                        {origin}/
                      </span>
                      <input
                        type="text"
                        value={invitation.slug}
                        onChange={(e) =>
                          setInvitation((prev) =>
                            prev ? { ...prev, slug: e.target.value.toLowerCase() } : prev,
                          )
                        }
                        className="flex-1 px-3 py-2 text-sm font-mono focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Gunakan huruf kecil, angka, dan tanda hubung (contoh: budi-ani).
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Foto Sampul (Cover)</h2>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-24 rounded overflow-hidden border border-neutral-200 shrink-0">
                      <SafeImage
                        src={invitation.coverImageUrl}
                        alt="Cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400">
                        <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>
                          {uploadingKey === 'cover' ? 'Mengompresi...' : 'Ganti Foto Sampul'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], 'cover', (url) =>
                              setInvitation((prev) =>
                                prev ? { ...prev, coverImageUrl: url } : prev,
                              ),
                            )
                          }
                        />
                      </label>
                      <p className="text-[11px] text-neutral-500">
                        Disarankan rasio vertikal 3:4. Dikompresi otomatis sebelum diunggah.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Visibility Toggles */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">Bagian Halaman Undangan</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { key: 'showCouple', label: 'Profil Mempelai' },
                    { key: 'showCountdown', label: 'Hitung Mundur' },
                    { key: 'showEvents', label: 'Jadwal Acara' },
                    { key: 'showLoveStory', label: 'Love Story' },
                    { key: 'showGallery', label: 'Galeri Foto' },
                    { key: 'showGifts', label: 'Amplop Digital' },
                    { key: 'showRsvp', label: 'RSVP & Buku Tamu' },
                    { key: 'showMusic', label: 'Musik Latar' },
                  ].map((sec) => {
                    const checked =
                      invitation.sectionConfig[sec.key as keyof typeof invitation.sectionConfig];
                    return (
                      <label
                        key={sec.key}
                        className="flex items-center justify-between p-3 border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400"
                      >
                        <span className="text-xs font-medium text-neutral-800">{sec.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setInvitation((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    sectionConfig: {
                                      ...prev.sectionConfig,
                                      [sec.key]: e.target.checked,
                                    },
                                  }
                                : prev,
                            )
                          }
                          className="accent-neutral-900 w-4 h-4"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 4. GALERI, LOVE STORY & MUSIK */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">
                    Galeri, Love Story &amp; Musik
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Kelola foto pre-wedding, lini masa cerita cinta, dan musik latar undangan.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveInvitation()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Cerita & Musik'}</span>
                </button>
              </div>

              {/* Gallery Upload & Grid */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-900">Galeri Pre-Wedding</h2>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {gallery.length} / 24 foto terpakai · Kompresi otomatis aktif
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={galleryCaption}
                      onChange={(e) => setGalleryCaption(e.target.value)}
                      placeholder="Keterangan foto (opsional)"
                      className="px-3 py-1.5 text-xs border border-neutral-200 rounded-md w-48"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-neutral-900 text-white rounded-md cursor-pointer hover:bg-neutral-800 whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        {uploadingKey === 'gallery' ? 'Mengunggah...' : 'Unggah Foto'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleGalleryFileUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>

                {gallery.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-8 text-center border border-dashed border-neutral-200 rounded-md">
                    Belum ada foto galeri. Unggah foto pertama Anda di atas.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {gallery.map((img) => (
                      <div
                        key={img.id}
                        className="group relative rounded-md overflow-hidden border border-neutral-200 bg-neutral-50"
                      >
                        <div className="aspect-[3/4]">
                          <SafeImage
                            src={img.imageUrl}
                            alt={img.caption || 'Foto galeri'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2 flex items-center justify-between gap-2 bg-white border-t border-neutral-200">
                          <span className="text-[11px] text-neutral-600 truncate">
                            {img.caption || 'Tanpa keterangan'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteGallery(img.id)}
                            className="p-1 text-neutral-400 hover:text-red-600"
                            aria-label="Hapus foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Love Story Editor */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-neutral-900">Lini Masa Love Story</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const next: LoveStoryItem = {
                        id: `story-${Date.now()}`,
                        year: String(new Date().getFullYear()),
                        title: '',
                        description: '',
                      };
                      setInvitation((prev) =>
                        prev ? { ...prev, loveStory: [...prev.loveStory, next] } : prev,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:border-neutral-400"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Tambah Momen</span>
                  </button>
                </div>

                <div className="divide-y divide-neutral-200">
                  {invitation.loveStory.map((story, idx) => {
                    const updateStory = (field: keyof LoveStoryItem, val: string) => {
                      setInvitation((prev) => {
                        if (!prev) return prev;
                        const next = [...prev.loveStory];
                        next[idx] = { ...next[idx], [field]: val };
                        return { ...prev, loveStory: next };
                      });
                    };
                    return (
                      <div key={story.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-3 space-y-1">
                            <label className="text-xs text-neutral-600">Tahun</label>
                            <input
                              type="text"
                              value={story.year}
                              onChange={(e) => updateStory('year', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-8 space-y-1">
                            <label className="text-xs text-neutral-600">Judul Momen</label>
                            <input
                              type="text"
                              value={story.title}
                              onChange={(e) => updateStory('title', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                            />
                          </div>
                          <div className="sm:col-span-1 flex items-end justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                setInvitation((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        loveStory: prev.loveStory.filter((s) => s.id !== story.id),
                                      }
                                    : prev,
                                )
                              }
                              className="p-2 text-neutral-400 hover:text-red-600"
                              aria-label="Hapus cerita"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                        <textarea
                          rows={2}
                          value={story.description}
                          onChange={(e) => updateStory('description', e.target.value)}
                          placeholder="Ceritakan singkat momen berkesan Anda..."
                          className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Background Music */}
              <div className="bg-white border border-neutral-200 rounded-md p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-900">Musik Latar Undangan</h2>
                    <p className="text-xs text-neutral-500">
                      Pilih instrumen bawaan yang ringan atau unggah berkas MP3 pilihan Anda.
                    </p>
                  </div>
                  <label className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400 whitespace-nowrap">
                    <Music className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{uploadingKey === 'music' ? 'Mengunggah...' : 'Unggah MP3'}</span>
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/ogg,audio/wav"
                      className="hidden"
                      onChange={(e) => handleMusicUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {DEFAULT_MUSIC_TRACKS.map((track) => {
                    const active = invitation.musicUrl === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() =>
                          setInvitation((prev) =>
                            prev
                              ? { ...prev, musicUrl: track.id, musicTitle: track.title }
                              : prev,
                          )
                        }
                        className={`p-3.5 text-left rounded-md border transition-colors ${
                          active
                            ? 'border-neutral-900 bg-neutral-50'
                            : 'border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        <p className="text-sm font-medium text-neutral-900">{track.title}</p>
                        <p className="text-xs text-neutral-500 mt-0.5">{track.mood}</p>
                      </button>
                    );
                  })}
                </div>

                {!invitation.musicUrl.startsWith('preset:') && (
                  <p className="text-xs text-neutral-600">
                    Audio kustom aktif: <span className="font-medium">{invitation.musicTitle}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 5. AMPLOP DIGITAL (KADO) */}
          {activeTab === 'gifts' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Amplop Digital &amp; Kado</h1>
                  <p className="text-xs text-neutral-500">
                    Atur nomor rekening bank, e-wallet, kode QRIS, dan alamat pengiriman kado fisik.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveInvitation()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Amplop Digital'}</span>
                </button>
              </div>

              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-neutral-900">Daftar Rekening / E-Wallet</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const next: BankAccount = {
                        id: `bank-${Date.now()}`,
                        bankName: '',
                        accountNumber: '',
                        accountHolder: '',
                      };
                      setInvitation((prev) =>
                        prev
                          ? {
                              ...prev,
                              giftsData: {
                                ...prev.giftsData,
                                banks: [...(prev.giftsData.banks || []), next],
                              },
                            }
                          : prev,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:border-neutral-400"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Tambah Rekening</span>
                  </button>
                </div>

                <div className="divide-y divide-neutral-200">
                  {(invitation.giftsData.banks || []).map((bank, idx) => {
                    const updateBank = (field: keyof BankAccount, val: string) => {
                      setInvitation((prev) => {
                        if (!prev) return prev;
                        const nextBanks = [...prev.giftsData.banks];
                        nextBanks[idx] = { ...nextBanks[idx], [field]: val };
                        return { ...prev, giftsData: { ...prev.giftsData, banks: nextBanks } };
                      });
                    };
                    return (
                      <div
                        key={bank.id}
                        className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <div className="sm:col-span-4 space-y-1">
                          <label className="text-xs text-neutral-600">Nama Bank / E-Wallet</label>
                          <input
                            type="text"
                            value={bank.bankName}
                            onChange={(e) => updateBank('bankName', e.target.value)}
                            placeholder="Bank BCA / GoPay"
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                          />
                        </div>
                        <div className="sm:col-span-4 space-y-1">
                          <label className="text-xs text-neutral-600">Nomor Rekening</label>
                          <input
                            type="text"
                            value={bank.accountNumber}
                            onChange={(e) => updateBank('accountNumber', e.target.value)}
                            className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md tabular-nums"
                          />
                        </div>
                        <div className="sm:col-span-3 space-y-1">
                          <label className="text-xs text-neutral-600">Atas Nama</label>
                          <input
                            type="text"
                            value={bank.accountHolder}
                            onChange={(e) => updateBank('accountHolder', e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setInvitation((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      giftsData: {
                                        ...prev.giftsData,
                                        banks: prev.giftsData.banks.filter((b) => b.id !== bank.id),
                                      },
                                    }
                                  : prev,
                              )
                            }
                            className="p-2 text-neutral-400 hover:text-red-600"
                            aria-label="Hapus rekening"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Gambar QRIS</h2>
                  <div className="flex items-center gap-4">
                    {invitation.giftsData.qrisUrl ? (
                      <div className="w-28 h-28 border border-neutral-200 rounded overflow-hidden shrink-0">
                        <SafeImage
                          src={invitation.giftsData.qrisUrl}
                          alt="QRIS"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-28 h-28 border border-dashed border-neutral-300 rounded flex items-center justify-center text-xs text-neutral-400 shrink-0">
                        Belum ada
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400">
                        <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{uploadingKey === 'qris' ? 'Mengunggah...' : 'Unggah QRIS'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], 'qris', (url) =>
                              setInvitation((prev) =>
                                prev
                                  ? { ...prev, giftsData: { ...prev.giftsData, qrisUrl: url } }
                                  : prev,
                              ),
                            )
                          }
                        />
                      </label>
                      {invitation.giftsData.qrisUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setInvitation((prev) =>
                              prev
                                ? { ...prev, giftsData: { ...prev.giftsData, qrisUrl: '' } }
                                : prev,
                            )
                          }
                          className="block text-xs text-red-600 hover:underline"
                        >
                          Hapus QRIS
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Alamat Kirim Kado Fisik</h2>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Nama Penerima</label>
                    <input
                      type="text"
                      value={invitation.giftsData.recipientName}
                      onChange={(e) =>
                        setInvitation((prev) =>
                          prev
                            ? {
                                ...prev,
                                giftsData: { ...prev.giftsData, recipientName: e.target.value },
                              }
                            : prev,
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Alamat Lengkap</label>
                    <textarea
                      rows={3}
                      value={invitation.giftsData.physicalAddress}
                      onChange={(e) =>
                        setInvitation((prev) =>
                          prev
                            ? {
                                ...prev,
                                giftsData: { ...prev.giftsData, physicalAddress: e.target.value },
                              }
                            : prev,
                        )
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. BUKU TAMU & GENERATOR LINK WA */}
          {activeTab === 'guests' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">
                    Buku Tamu &amp; Generator Link WhatsApp
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Hasilkan tautan personal (?to=Nama+Tamu) dan kirim pesan undangan langsung ke WhatsApp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBulkModal((v) => !v)}
                  className="self-start sm:self-auto px-3.5 py-2 text-xs font-medium border border-neutral-200 bg-white rounded-md hover:border-neutral-400"
                >
                  {showBulkModal ? 'Tutup Impor Massal' : 'Impor Massal (Paste Teks)'}
                </button>
              </div>

              {/* Add Single Guest or Bulk Import */}
              {showBulkModal ? (
                <form
                  onSubmit={handleBulkImportGuests}
                  className="bg-white border border-neutral-200 rounded-md p-6 space-y-3"
                >
                  <h2 className="text-sm font-semibold text-neutral-900">Impor Daftar Tamu Massal</h2>
                  <p className="text-xs text-neutral-500">
                    Tulis satu nama per baris. Opsional gunakan pemisah <code className="font-mono">|</code> untuk nomor WA dan grup (contoh: <code className="font-mono">Budi Santoso | 628123456789 | Keluarga</code>).
                  </p>
                  <textarea
                    rows={5}
                    value={bulkGuestsText}
                    onChange={(e) => setBulkGuestsText(e.target.value)}
                    placeholder={`Budi Santoso & Keluarga | 628121234567 | Keluarga\nSiti Rahmawati | 628139876543 | Sahabat\nRekan Kantor Divisi Produk`}
                    className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkModal(false)}
                      className="px-3.5 py-2 text-xs font-medium border border-neutral-200 rounded-md"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800"
                    >
                      Impor Daftar Tamu
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handleAddSingleGuest}
                  className="bg-white border border-neutral-200 rounded-md p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-5 space-y-1">
                    <label className="text-xs text-neutral-600">Nama Tamu</label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Contoh: Bapak Hendra & Ibu"
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-xs text-neutral-600">No. WhatsApp (Opsional)</label>
                    <input
                      type="text"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="62812xxxx"
                      className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs text-neutral-600">Grup</label>
                    <input
                      type="text"
                      value={guestGroup}
                      onChange={(e) => setGuestGroup(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-2 px-3 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800"
                    >
                      Tambah Tamu
                    </button>
                  </div>
                </form>
              )}

              {/* WhatsApp Message Template Editor */}
              <div className="bg-white border border-neutral-200 rounded-md p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-900">Template Pesan WhatsApp</h2>
                    <p className="text-xs text-neutral-500 break-words">
                      Variabel tersedia: <code className="font-mono">{'{nama_tamu}'}</code>,{' '}
                      <code className="font-mono">{'{mempelai}'}</code>,{' '}
                      <code className="font-mono">{'{link_undangan}'}</code>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveInvitation()}
                    className="px-3.5 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:border-neutral-400"
                  >
                    Simpan Template
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={invitation.whatsappTemplate}
                  onChange={(e) =>
                    setInvitation((prev) =>
                      prev ? { ...prev, whatsappTemplate: e.target.value } : prev,
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-neutral-200 rounded-md leading-relaxed"
                />
              </div>

              {/* Guests Table */}
              <div className="bg-white border border-neutral-200 rounded-md overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-neutral-600 tabular-nums">
                    Menampilkan {filteredGuests.length} dari {guests.length} tamu
                  </p>
                  <input
                    type="search"
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder="Cari nama atau grup..."
                    className="px-3 py-1.5 text-xs border border-neutral-200 rounded-md w-full sm:w-64"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500">
                        <th className="py-2.5 px-4">Nama Tamu</th>
                        <th className="py-2.5 px-4">Grup</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 text-sm">
                      {filteredGuests.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs text-neutral-500">
                            Belum ada tamu yang tercatat.
                          </td>
                        </tr>
                      ) : (
                        filteredGuests.map((g) => (
                          <tr key={g.id} className="hover:bg-neutral-50/70">
                            <td className="py-3 px-4">
                              <p className="font-medium text-neutral-900">{g.name}</p>
                              {g.phone && (
                                <p className="text-xs font-mono text-neutral-500">{g.phone}</p>
                              )}
                            </td>
                            <td className="py-3 px-4 text-xs text-neutral-600">{g.groupName}</td>
                            <td className="py-3 px-4 text-xs">
                              <button
                                type="button"
                                onClick={() => handleMarkGuestSent(g, !g.isSent)}
                                className={
                                  g.isSent
                                    ? 'text-emerald-700 font-medium hover:underline'
                                    : 'text-neutral-500 hover:underline'
                                }
                              >
                                {g.isSent ? 'Terkirim' : 'Belum dikirim'}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => copyText(g.id, makePersonalUrl(g.name))}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-neutral-200 rounded hover:border-neutral-400"
                                >
                                  {copiedKey === g.id ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-600" strokeWidth={1.75} />
                                      <span>Disalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      <span>Salin Link</span>
                                    </>
                                  )}
                                </button>
                                <a
                                  href={makeWhatsAppShareUrl(g)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => {
                                    if (!g.isSent) handleMarkGuestSent(g, true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-neutral-900 text-white rounded hover:bg-neutral-800 whitespace-nowrap"
                                >
                                  <Send className="w-3 h-3" strokeWidth={1.5} />
                                  <span>Kirim WA</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteGuest(g.id)}
                                  className="p-1.5 text-neutral-400 hover:text-red-600"
                                  aria-label="Hapus tamu"
                                >
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. DAFTAR RSVP & UCAPAN */}
          {activeTab === 'rsvps' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Daftar RSVP &amp; Ucapan</h1>
                  <p className="text-xs text-neutral-500">
                    Pantau konfirmasi kehadiran, moderasi ucapan publik, dan ekspor data ke CSV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportRsvpCsv}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Ekspor CSV</span>
                </button>
              </div>

              <div className="bg-white border border-neutral-200 rounded-md overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-md self-start">
                    {[
                      { id: 'all', label: 'Semua' },
                      { id: 'hadir', label: 'Hadir' },
                      { id: 'tidak_hadir', label: 'Tidak Hadir' },
                      { id: 'ragu', label: 'Ragu' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setRsvpFilter(f.id as typeof rsvpFilter)}
                        className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                          rsvpFilter === f.id
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    value={rsvpSearch}
                    onChange={(e) => setRsvpSearch(e.target.value)}
                    placeholder="Cari nama atau isi ucapan..."
                    className="px-3 py-1.5 text-xs border border-neutral-200 rounded-md w-full sm:w-64"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500">
                        <th className="py-2.5 px-4">Nama Tamu</th>
                        <th className="py-2.5 px-4">Kehadiran</th>
                        <th className="py-2.5 px-4 text-right">Jumlah</th>
                        <th className="py-2.5 px-4">Ucapan</th>
                        <th className="py-2.5 px-4 text-right">Moderasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 text-sm">
                      {filteredRsvps.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-xs text-neutral-500">
                            Belum ada konfirmasi RSVP yang sesuai filter.
                          </td>
                        </tr>
                      ) : (
                        filteredRsvps.map((r) => (
                          <tr key={r.id} className="hover:bg-neutral-50/70 align-top">
                            <td className="py-3 px-4">
                              <p className="font-medium text-neutral-900">{r.guestName}</p>
                              <p className="text-[11px] text-neutral-400">
                                {new Date(r.createdAt).toLocaleDateString('id-ID')}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <span
                                className={
                                  r.attendance === 'hadir'
                                    ? 'text-emerald-700 font-medium'
                                    : r.attendance === 'tidak_hadir'
                                      ? 'text-red-700 font-medium'
                                      : 'text-amber-700 font-medium'
                                }
                              >
                                {r.attendance === 'hadir'
                                  ? 'Hadir'
                                  : r.attendance === 'tidak_hadir'
                                    ? 'Tidak Hadir'
                                    : 'Masih Ragu'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right text-xs font-mono tabular-nums">
                              {r.guestCount}
                            </td>
                            <td className="py-3 px-4 text-xs text-neutral-600 max-w-md">
                              <p className={!r.isVisible ? 'line-through opacity-50' : ''}>
                                {r.message || '—'}
                              </p>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleRsvpVisibility(r)}
                                  title={r.isVisible ? 'Sembunyikan ucapan' : 'Tampilkan ucapan'}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-neutral-200 rounded hover:border-neutral-400"
                                >
                                  {r.isVisible ? (
                                    <>
                                      <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      <span>Sembunyikan</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      <span>Tampilkan</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRsvp(r.id)}
                                  className="p-1.5 text-neutral-400 hover:text-red-600"
                                  aria-label="Hapus RSVP"
                                >
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
