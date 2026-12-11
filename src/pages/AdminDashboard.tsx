import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  FileText,
  Globe,
  KeyRound,
  LayoutDashboard,
  Palette,
  Plus,
  Save,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { DashboardShell, type NavItem } from '../components/DashboardShell.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { uploadCompressedImage } from '../lib/mediaUpload.ts';
import { EDITORIAL_ASSETS } from '../constants/assets.ts';
import type { FaqItem, PricingPlan, SiteSettingsRecord, ThemeRecord } from '../types/domain.ts';

const ADMIN_NAV: NavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'clients', label: 'Manajemen Client', icon: Users },
  { id: 'invitations', label: 'Manajemen Undangan', icon: FileText },
  { id: 'themes', label: 'Manajemen Tema', icon: Palette },
  { id: 'settings', label: 'Pengaturan Website', icon: Globe },
  { id: 'account', label: 'Akun Admin', icon: Shield },
];

interface AdminClientRow {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  planName: string;
  isActive: boolean;
  createdAt: string;
  invitation: {
    id: string;
    slug: string;
    status: string;
    expiresAt: string | null;
    themeId: string | null;
  } | null;
}

interface AdminInvitationRow {
  id: string;
  slug: string;
  status: string;
  expiresAt: string | null;
  themeId: string | null;
  coupleData: {
    groom?: { nickname?: string };
    bride?: { nickname?: string };
  };
  ownerName: string;
  ownerEmail: string;
  ownerPlan: string;
  themeName: string | null;
}

interface OverviewPayload {
  stats: {
    activeClients: number;
    totalClients: number;
    publishedInvitations: number;
    totalInvitations: number;
    totalGuests: number;
    totalRsvps: number;
    totalAttendingGuests: number;
  };
  registrationChart: { key: string; label: string; count: number }[];
  recentClients: {
    id: string;
    fullName: string;
    email: string;
    planName: string;
    isActive: boolean;
    createdAt: string;
  }[];
}

export default function AdminDashboard() {
  const { profile, authFetch, logout, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [clients, setClients] = useState<AdminClientRow[]>([]);
  const [invitations, setInvitations] = useState<AdminInvitationRow[]>([]);
  const [themes, setThemes] = useState<ThemeRecord[]>([]);
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);

  // Client filters & modals
  const [clientSearch, setClientSearch] = useState('');
  const [clientFilter, setClientFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClient, setNewClient] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    planName: 'Editorial',
    themeId: '',
    slug: '',
  });
  const [resetTarget, setResetTarget] = useState<AdminClientRow | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Theme creation/edit
  const [showThemeForm, setShowThemeForm] = useState(false);
  const [editingThemeId, setEditingThemeId] = useState<string | null>(null);
  const [themeForm, setThemeForm] = useState({
    name: '',
    category: 'Editorial',
    description: '',
    thumbnailUrl: EDITORIAL_ASSETS.themeIvory as string,
    componentKey: 'ivory-editorial',
    defaultFont: 'Cormorant Garamond',
    bg: '#FAF8F5',
    surface: '#F2EDE4',
    text: '#1C1917',
    accent: '#8C6A4A',
  });

  // Admin account form
  const [accountName, setAccountName] = useState(profile?.fullName || '');
  const [accountPhone, setAccountPhone] = useState(profile?.phone || '');
  const [accountNewPassword, setAccountNewPassword] = useState('');

  const flash = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
  };

  useEffect(() => {
    if (profile) {
      setAccountName(profile.fullName);
      setAccountPhone(profile.phone);
    }
  }, [profile]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, clRes, invRes, thRes, stRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/clients'),
        authFetch('/api/admin/invitations'),
        authFetch('/api/admin/themes'),
        authFetch('/api/admin/settings'),
      ]);
      const [ov, cl, inv, th, st] = await Promise.all([
        ovRes.json(),
        clRes.json(),
        invRes.json(),
        thRes.json(),
        stRes.json(),
      ]);
      if (ovRes.ok) setOverview(ov);
      if (clRes.ok) setClients(cl.clients || []);
      if (invRes.ok) setInvitations(inv.invitations || []);
      if (thRes.ok) {
        setThemes(th.themes || []);
        if (th.themes?.[0]?.id) {
          setNewClient((prev) => (prev.themeId ? prev : { ...prev, themeId: th.themes[0].id }));
        }
      }
      if (stRes.ok) setSettings(st.settings);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal memuat data admin.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/clients', {
        method: 'POST',
        body: JSON.stringify(newClient),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat akun client.');
      setShowAddClient(false);
      setNewClient({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        planName: 'Editorial',
        themeId: themes[0]?.id || '',
        slug: '',
      });
      flash('success', `Akun client ${data.client.fullName} berhasil dibuat tanpa keluar dari sesi Admin.`);
      await loadAll();
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal membuat akun client.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleClientActive = async (client: AdminClientRow) => {
    try {
      const res = await authFetch(`/api/admin/clients/${client.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !client.isActive }),
      });
      if (!res.ok) throw new Error('Gagal memperbarui status client.');
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? { ...c, isActive: !client.isActive } : c)),
      );
      flash('success', 'Status akun client diperbarui.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const handleResetClientPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || resetPasswordVal.length < 6) return;
    setSaving(true);
    try {
      const res = await authFetch(`/api/admin/clients/${resetTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ newPassword: resetPasswordVal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mereset kata sandi.');
      setResetTarget(null);
      setResetPasswordVal('');
      flash('success', `Kata sandi ${resetTarget.fullName} berhasil diperbarui.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal mereset kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/clients/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus akun client.');
      setClients((prev) => prev.filter((c) => c.id !== id));
      setInvitations((prev) => prev.filter((inv) => inv.ownerEmail !== clients.find((c) => c.id === id)?.email));
      setDeleteConfirmId(null);
      flash('success', 'Akun client telah dihapus.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menghapus client.');
    }
  };

  const handleUpdateInvitation = async (
    id: string,
    updates: { status?: string; expiresAt?: string | null },
  ) => {
    try {
      const res = await authFetch(`/api/admin/invitations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Gagal memperbarui undangan.');
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                ...(updates.status ? { status: updates.status } : {}),
                ...(updates.expiresAt !== undefined ? { expiresAt: updates.expiresAt } : {}),
              }
            : inv,
        ),
      );
      flash('success', 'Status undangan diperbarui.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal memperbarui undangan.');
    }
  };

  const openEditTheme = (t: ThemeRecord) => {
    setEditingThemeId(t.id);
    setThemeForm({
      name: t.name,
      category: t.category,
      description: t.description,
      thumbnailUrl: t.thumbnailUrl,
      componentKey: t.componentKey,
      defaultFont: t.defaultFont,
      bg: t.defaultColors?.bg || '#FAF8F5',
      surface: t.defaultColors?.surface || '#F2EDE4',
      text: t.defaultColors?.text || '#1C1917',
      accent: t.defaultColors?.accent || '#8C6A4A',
    });
    setShowThemeForm(true);
  };

  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: themeForm.name,
      category: themeForm.category,
      description: themeForm.description,
      thumbnailUrl: themeForm.thumbnailUrl,
      componentKey: themeForm.componentKey,
      defaultFont: themeForm.defaultFont,
      defaultColors: {
        bg: themeForm.bg,
        surface: themeForm.surface,
        text: themeForm.text,
        accent: themeForm.accent,
      },
    };
    try {
      const url = editingThemeId ? `/api/admin/themes/${editingThemeId}` : '/api/admin/themes';
      const method = editingThemeId ? 'PATCH' : 'POST';
      const res = await authFetch(url, { method, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan tema.');
      setShowThemeForm(false);
      setEditingThemeId(null);
      await loadAll();
      flash('success', editingThemeId ? 'Tema berhasil diperbarui.' : 'Tema baru ditambahkan.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan tema.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleThemeActive = async (t: ThemeRecord) => {
    try {
      const res = await authFetch(`/api/admin/themes/${t.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !t.isActive }),
      });
      if (!res.ok) throw new Error('Gagal mengubah status tema.');
      setThemes((prev) =>
        prev.map((item) => (item.id === t.id ? { ...item, isActive: !t.isActive } : item)),
      );
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal memperbarui tema.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan pengaturan.');
      setSettings(data.settings);
      flash('success', 'Pengaturan global website berhasil disimpan.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAdminAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/auth/account', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: accountName,
          phone: accountPhone,
          newPassword: accountNewPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memperbarui akun admin.');
      setAccountNewPassword('');
      await refreshProfile();
      flash('success', 'Profil dan kredensial admin berhasil diperbarui.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Gagal memperbarui akun.');
    } finally {
      setSaving(false);
    }
  };

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return clients.filter((c) => {
      if (clientFilter === 'active' && !c.isActive) return false;
      if (clientFilter === 'inactive' && c.isActive) return false;
      if (
        q &&
        !c.fullName.toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q) &&
        !(c.invitation?.slug || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [clients, clientSearch, clientFilter]);

  const maxChartVal = useMemo(() => {
    const counts = overview?.registrationChart?.map((m) => m.count) || [1];
    return Math.max(1, ...counts);
  }, [overview]);

  if (!profile) return null;

  return (
    <DashboardShell
      areaLabel="Admin Console"
      items={ADMIN_NAV}
      activeId={activeTab}
      onSelect={setActiveTab}
      profile={profile}
      onLogout={logout}
      headerAction={
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-md hover:border-neutral-400 whitespace-nowrap"
          >
            Dasbor Klien
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 whitespace-nowrap"
          >
            <span>Lihat Website</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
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

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white border border-neutral-200 rounded-md" />
            ))}
          </div>
          <div className="h-64 bg-white border border-neutral-200 rounded-md" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1. DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-semibold text-neutral-900">Ringkasan Platform</h1>
                <p className="text-xs text-neutral-500">
                  Statistik operasional keseluruhan klien, undangan terpublikasi, dan RSVP.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Total Client Aktif</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {overview.stats.activeClients}
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    Dari {overview.stats.totalClients} akun terdaftar
                  </p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Undangan Terpublikasi</p>
                  <p className="text-2xl font-semibold text-emerald-700 tabular-nums">
                    {overview.stats.publishedInvitations}
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    Total {overview.stats.totalInvitations} undangan dibuat
                  </p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Total Tamu Terdaftar</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {overview.stats.totalGuests}
                  </p>
                  <p className="text-xs text-neutral-500">Di seluruh buku tamu klien</p>
                </div>

                <div className="bg-white border border-neutral-200 rounded-md p-5 space-y-1">
                  <p className="text-xs text-neutral-500">Total RSVP Masuk</p>
                  <p className="text-2xl font-semibold text-neutral-900 tabular-nums">
                    {overview.stats.totalRsvps}
                  </p>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    {overview.stats.totalAttendingGuests} tamu terkonfirmasi hadir
                  </p>
                </div>
              </div>

              {/* Registration Chart + Recent Clients */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-md p-6 space-y-5">
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-900">
                      Pendaftaran Client (6 Bulan Terakhir)
                    </h2>
                    <p className="text-xs text-neutral-500">Akun klien baru per bulan</p>
                  </div>
                  <div className="h-44 flex items-end gap-3 pt-4">
                    {overview.registrationChart.map((bar) => {
                      const heightPct = Math.max(8, Math.round((bar.count / maxChartVal) * 100));
                      return (
                        <div key={bar.key} className="flex-1 flex flex-col items-center gap-2">
                          <span className="text-xs font-mono text-neutral-700 tabular-nums">
                            {bar.count}
                          </span>
                          <div className="w-full bg-neutral-100 rounded-sm h-28 flex items-end overflow-hidden">
                            <div
                              className="w-full bg-neutral-900 rounded-sm transition-all"
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-neutral-500 whitespace-nowrap">
                            {bar.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-md overflow-hidden">
                  <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-neutral-900">Client Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('clients')}
                      className="text-xs font-medium text-neutral-600 hover:text-neutral-900"
                    >
                      Kelola Semua
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500">
                          <th className="py-2.5 px-4">Nama &amp; Email</th>
                          <th className="py-2.5 px-4">Paket</th>
                          <th className="py-2.5 px-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200 text-sm">
                        {overview.recentClients.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 px-4">
                              <p className="font-medium text-neutral-900">{c.fullName}</p>
                              <p className="text-xs text-neutral-500">{c.email}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-neutral-600">{c.planName}</td>
                            <td className="py-3 px-4 text-right text-xs">
                              <span
                                className={
                                  c.isActive
                                    ? 'text-emerald-700 font-medium'
                                    : 'text-red-700 font-medium'
                                }
                              >
                                {c.isActive ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MANAJEMEN CLIENT */}
          {activeTab === 'clients' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Manajemen Client</h1>
                  <p className="text-xs text-neutral-500">
                    Daftarkan akun calon pengantin atau EO baru, reset sandi, dan kelola status aktif.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddClient((v) => !v)}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{showAddClient ? 'Tutup Form' : 'Tambah User Client'}</span>
                </button>
              </div>

              {showAddClient && (
                <form
                  onSubmit={handleCreateClient}
                  className="bg-white border border-neutral-200 rounded-md p-6 space-y-4"
                >
                  <h2 className="text-sm font-semibold text-neutral-900">
                    Daftarkan Akun Client Baru
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Nama Lengkap / Pasangan</label>
                      <input
                        type="text"
                        required
                        value={newClient.fullName}
                        onChange={(e) => setNewClient({ ...newClient, fullName: e.target.value })}
                        placeholder="Budi & Ani"
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Email Login Client</label>
                      <input
                        type="email"
                        required
                        value={newClient.email}
                        onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                        placeholder="budi.ani@email.com"
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Password Awal</label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={newClient.password}
                        onChange={(e) => setNewClient({ ...newClient, password: e.target.value })}
                        placeholder="Minimal 6 karakter"
                        className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Nomor WhatsApp</label>
                      <input
                        type="text"
                        value={newClient.phone}
                        onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                        placeholder="62812xxxx"
                        className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Paket</label>
                      <select
                        value={newClient.planName}
                        onChange={(e) => setNewClient({ ...newClient, planName: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white"
                      >
                        {(settings?.pricingPlans || [
                          { id: '1', name: 'Esensial' },
                          { id: '2', name: 'Editorial' },
                          { id: '3', name: 'Eksklusif' },
                        ]).map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Tema Awal</label>
                      <select
                        value={newClient.themeId}
                        onChange={(e) => setNewClient({ ...newClient, themeId: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white"
                      >
                        {themes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.category})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                      <label className="text-xs text-neutral-600">
                        Slug Tautan Undangan (Opsional, otomatis dibuat jika kosong)
                      </label>
                      <input
                        type="text"
                        value={newClient.slug}
                        onChange={(e) =>
                          setNewClient({ ...newClient, slug: e.target.value.toLowerCase() })
                        }
                        placeholder="contoh: budi-ani"
                        className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddClient(false)}
                      className="px-4 py-2 text-xs font-medium border border-neutral-200 rounded-md"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
                    >
                      {saving ? 'Mendaftarkan...' : 'Buat Akun Client'}
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-neutral-200 rounded-md overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-md self-start">
                    {[
                      { id: 'all', label: 'Semua' },
                      { id: 'active', label: 'Aktif' },
                      { id: 'inactive', label: 'Nonaktif' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setClientFilter(f.id as typeof clientFilter)}
                        className={`px-3 py-1 text-xs font-medium rounded ${
                          clientFilter === f.id
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-600'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Cari nama, email, atau slug..."
                    className="px-3 py-1.5 text-xs border border-neutral-200 rounded-md w-full sm:w-64"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500">
                        <th className="py-2.5 px-4">Client</th>
                        <th className="py-2.5 px-4">Paket &amp; Slug</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 text-sm">
                      {filteredClients.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs text-neutral-500">
                            Tidak ada akun client ditemukan.
                          </td>
                        </tr>
                      ) : (
                        filteredClients.map((c) => (
                          <tr key={c.id} className="hover:bg-neutral-50/70">
                            <td className="py-3 px-4">
                              <p className="font-medium text-neutral-900">{c.fullName}</p>
                              <p className="text-xs text-neutral-500">
                                {c.email} {c.phone ? `· ${c.phone}` : ''}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <p className="text-neutral-900 font-medium">{c.planName}</p>
                              {c.invitation && (
                                <Link
                                  to={`/${c.invitation.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-mono text-neutral-500 hover:text-neutral-900 hover:underline"
                                >
                                  /{c.invitation.slug}
                                </Link>
                              )}
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <button
                                type="button"
                                onClick={() => handleToggleClientActive(c)}
                                className={
                                  c.isActive
                                    ? 'text-emerald-700 font-medium hover:underline'
                                    : 'text-red-700 font-medium hover:underline'
                                }
                              >
                                {c.isActive ? 'Aktif' : 'Nonaktif'}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetTarget(c);
                                    setResetPasswordVal('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-neutral-200 rounded hover:border-neutral-400"
                                >
                                  <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  <span>Reset Sandi</span>
                                </button>
                                {deleteConfirmId === c.id ? (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteClient(c.id)}
                                      className="px-2 py-1 text-xs font-medium bg-red-600 text-white rounded"
                                    >
                                      Yakin Hapus
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="px-2 py-1 text-xs border border-neutral-200 rounded"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(c.id)}
                                    className="p-1.5 text-neutral-400 hover:text-red-600"
                                    aria-label="Hapus client"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reset Password Modal */}
              {resetTarget && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                  <form
                    onSubmit={handleResetClientPassword}
                    className="bg-white border border-neutral-200 rounded-md p-6 max-w-md w-full space-y-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Reset Kata Sandi Client
                      </h3>
                      <button
                        type="button"
                        onClick={() => setResetTarget(null)}
                        className="text-neutral-400 hover:text-neutral-900"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Tetapkan kata sandi baru untuk <span className="font-medium text-neutral-900">{resetTarget.fullName}</span> ({resetTarget.email}).
                    </p>
                    <input
                      type="text"
                      required
                      minLength={6}
                      value={resetPasswordVal}
                      onChange={(e) => setResetPasswordVal(e.target.value)}
                      placeholder="Masukkan sandi baru (min. 6 karakter)"
                      className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setResetTarget(null)}
                        className="px-3.5 py-2 text-xs border border-neutral-200 rounded-md"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md"
                      >
                        Simpan Sandi Baru
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* 3. MANAJEMEN UNDANGAN */}
          {activeTab === 'invitations' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-semibold text-neutral-900">Manajemen Undangan</h1>
                <p className="text-xs text-neutral-500">
                  Kontrol status publikasi, masa aktif, dan akses pratinjau seluruh undangan klien.
                </p>
              </div>

              <div className="bg-white border border-neutral-200 rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-medium text-neutral-500">
                        <th className="py-2.5 px-4">Undangan &amp; Slug</th>
                        <th className="py-2.5 px-4">Pemilik</th>
                        <th className="py-2.5 px-4">Status Publikasi</th>
                        <th className="py-2.5 px-4">Masa Aktif</th>
                        <th className="py-2.5 px-4 text-right">Preview</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 text-sm">
                      {invitations.map((inv) => {
                        const pair = `${inv.coupleData?.groom?.nickname || 'Mempelai'} & ${inv.coupleData?.bride?.nickname || ''}`;
                        const dateVal = inv.expiresAt
                          ? new Date(inv.expiresAt).toISOString().slice(0, 10)
                          : '';
                        return (
                          <tr key={inv.id} className="hover:bg-neutral-50/70">
                            <td className="py-3 px-4">
                              <p className="font-medium text-neutral-900">{pair}</p>
                              <p className="text-xs font-mono text-neutral-500">
                                /{inv.slug} · {inv.themeName || 'Default'}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-xs">
                              <p className="text-neutral-900">{inv.ownerName}</p>
                              <p className="text-neutral-500">{inv.ownerEmail}</p>
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={inv.status}
                                onChange={(e) =>
                                  handleUpdateInvitation(inv.id, { status: e.target.value })
                                }
                                className="px-2.5 py-1.5 text-xs border border-neutral-200 rounded-md bg-white"
                              >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="expired">Expired</option>
                                <option value="suspended">Suspended</option>
                              </select>
                            </td>
                            <td className="py-3 px-4">
                              <input
                                type="date"
                                value={dateVal}
                                onChange={(e) =>
                                  handleUpdateInvitation(inv.id, {
                                    expiresAt: e.target.value || null,
                                  })
                                }
                                className="px-2.5 py-1 text-xs font-mono border border-neutral-200 rounded-md tabular-nums"
                              />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Link
                                to={`/${inv.slug}?to=Tamu+Kehormatan`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-900 underline underline-offset-4"
                              >
                                <span>Buka</span>
                                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. MANAJEMEN TEMA */}
          {activeTab === 'themes' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">Manajemen Tema</h1>
                  <p className="text-xs text-neutral-500">
                    Tambah, sunting, atau aktifkan/nonaktifkan tema undangan di katalog publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingThemeId(null);
                    setThemeForm({
                      name: '',
                      category: 'Editorial',
                      description: '',
                      thumbnailUrl: EDITORIAL_ASSETS.themeIvory,
                      componentKey: 'ivory-editorial',
                      defaultFont: 'Cormorant Garamond',
                      bg: '#FAF8F5',
                      surface: '#F2EDE4',
                      text: '#1C1917',
                      accent: '#8C6A4A',
                    });
                    setShowThemeForm((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{showThemeForm ? 'Tutup Form' : 'Tambah Tema Baru'}</span>
                </button>
              </div>

              {showThemeForm && (
                <form
                  onSubmit={handleSaveTheme}
                  className="bg-white border border-neutral-200 rounded-md p-6 space-y-4"
                >
                  <h2 className="text-sm font-semibold text-neutral-900">
                    {editingThemeId ? 'Edit Tema Undangan' : 'Tambah Tema Baru'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Nama Tema</label>
                      <input
                        type="text"
                        required
                        value={themeForm.name}
                        onChange={(e) => setThemeForm({ ...themeForm, name: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Kategori</label>
                      <input
                        type="text"
                        value={themeForm.category}
                        onChange={(e) => setThemeForm({ ...themeForm, category: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Layout Component Key</label>
                      <select
                        value={themeForm.componentKey}
                        onChange={(e) =>
                          setThemeForm({ ...themeForm, componentKey: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md bg-white"
                      >
                        <option value="harvestmoon-village">harvestmoon-village (Lembah Mineral Harvest Moon)</option>
                        <option value="minecraft-voxel">minecraft-voxel (Cherry Grove Minecraft)</option>
                        <option value="animasi-petualangan-2">animasi-petualangan-2 (Lembah Senja II Storybook)</option>
                        <option value="animasi-petualangan-1">animasi-petualangan-1 (Lembah Senja I Storybook)</option>
                        <option value="jawa-keraton">jawa-keraton (Keraton Senja Jawa)</option>
                        <option value="betawi-bapang">betawi-bapang (Rumah Bapang Betawi)</option>
                        <option value="bali-pura">bali-pura (Pura Senja Bali)</option>
                        <option value="kyoto-sakura">kyoto-sakura (Lentera Senja Kyoto)</option>
                        <option value="minimalist-alabaster">minimalist-alabaster (Alabaster Minimalist)</option>
                        <option value="ivory-editorial">ivory-editorial (Hangat / Ivory)</option>
                        <option value="sage-botanical">sage-botanical (Taman / Sage)</option>
                        <option value="obsidian-evening">obsidian-evening (Malam / Obsidian)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-600">Font Judul Default</label>
                      <input
                        type="text"
                        value={themeForm.defaultFont}
                        onChange={(e) =>
                          setThemeForm({ ...themeForm, defaultFont: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs text-neutral-600">Thumbnail URL atau Unggah</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={themeForm.thumbnailUrl}
                          onChange={(e) =>
                            setThemeForm({ ...themeForm, thumbnailUrl: e.target.value })
                          }
                          className="flex-1 px-3 py-2 text-xs font-mono border border-neutral-200 rounded-md"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400">
                          <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Unggah</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await uploadCompressedImage(file, authFetch);
                                setThemeForm((prev) => ({ ...prev, thumbnailUrl: url }));
                              } catch (err) {
                                flash(
                                  'error',
                                  err instanceof Error ? err.message : 'Gagal unggah.',
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Deskripsi Singkat</label>
                    <textarea
                      rows={2}
                      value={themeForm.description}
                      onChange={(e) => setThemeForm({ ...themeForm, description: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(
                      [
                        ['bg', 'Warna Latar'],
                        ['surface', 'Warna Permukaan'],
                        ['text', 'Warna Teks'],
                        ['accent', 'Warna Aksen'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <div key={k} className="space-y-1">
                        <label className="text-xs text-neutral-600">{lbl}</label>
                        <div className="flex items-center gap-2 border border-neutral-200 rounded-md px-2 py-1.5">
                          <input
                            type="color"
                            value={themeForm[k]}
                            onChange={(e) => setThemeForm({ ...themeForm, [k]: e.target.value })}
                            className="w-6 h-6 border-0 bg-transparent cursor-pointer"
                          />
                          <span className="text-xs font-mono text-neutral-600">{themeForm[k]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowThemeForm(false)}
                      className="px-4 py-2 text-xs border border-neutral-200 rounded-md"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md"
                    >
                      Simpan Tema
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {themes.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white border border-neutral-200 rounded-md overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-neutral-100 overflow-hidden">
                        <SafeImage
                          src={t.thumbnailUrl}
                          alt={t.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-neutral-900">{t.name}</h3>
                          <span
                            className={`text-xs font-medium ${
                              t.isActive ? 'text-emerald-700' : 'text-neutral-400'
                            }`}
                          >
                            {t.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          {t.category} · {t.componentKey}
                        </p>
                        <p className="text-xs text-neutral-600 line-clamp-2">{t.description}</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 border-t border-neutral-200 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditTheme(t)}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-900"
                      >
                        Edit Tema
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleThemeActive(t)}
                        className="text-xs text-neutral-500 hover:text-neutral-900"
                      >
                        {t.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PENGATURAN WEBSITE (GLOBAL) */}
          {activeTab === 'settings' && settings && (
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900">
                    Pengaturan Website Global
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Kelola identitas merek, kontak CS, teks Hero, daftar paket harga, dan FAQ.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
                </button>
              </div>

              {/* Brand & Contacts */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">
                  Identitas Brand &amp; Kontak CS
                </h2>
                <div className="flex items-center gap-4 pb-2 border-b border-neutral-100">
                  <div className="w-14 h-14 rounded-md border border-neutral-200 bg-white p-1.5 flex items-center justify-center shrink-0">
                    <SafeImage
                      src={settings.logoUrl || EDITORIAL_ASSETS.brandLogo}
                      alt="Logo Website"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-neutral-700">Logo Website</p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md cursor-pointer hover:border-neutral-400">
                      <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Ganti Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await uploadCompressedImage(file, authFetch);
                            setSettings({ ...settings, logoUrl: url });
                            flash('success', 'Logo baru diunggah. Klik Simpan Pengaturan untuk menerapkan.');
                          } catch (err) {
                            flash('error', err instanceof Error ? err.message : 'Gagal unggah logo.');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Nama Website</label>
                    <input
                      type="text"
                      value={settings.siteName}
                      onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">WhatsApp CS (kode 62)</label>
                    <input
                      type="text"
                      value={settings.whatsappCs}
                      onChange={(e) => setSettings({ ...settings, whatsappCs: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Email Kontak</label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Instagram</label>
                    <input
                      type="text"
                      value={settings.instagram}
                      onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs text-neutral-600">Deskripsi SEO / Meta</label>
                    <input
                      type="text"
                      value={settings.seoDescription}
                      onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Hero Copy */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">Konten Hero Landing Page</h2>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Judul Utama (Headline)</label>
                    <input
                      type="text"
                      value={settings.heroData.headline}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroData: { ...settings.heroData, headline: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-600">Subjudul (Subheadline)</label>
                    <textarea
                      rows={2}
                      value={settings.heroData.subheadline}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroData: { ...settings.heroData, subheadline: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Plans Editor */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <h2 className="text-sm font-semibold text-neutral-900">Daftar Paket Harga</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {settings.pricingPlans.map((plan, idx) => {
                    const updatePlan = (patch: Partial<PricingPlan>) => {
                      const next = [...settings.pricingPlans];
                      next[idx] = { ...next[idx], ...patch };
                      setSettings({ ...settings, pricingPlans: next });
                    };
                    return (
                      <div
                        key={plan.id}
                        className="p-4 border border-neutral-200 rounded-md space-y-3"
                      >
                        <input
                          type="text"
                          value={plan.name}
                          onChange={(e) => updatePlan({ name: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-sm font-semibold border border-neutral-200 rounded"
                        />
                        <input
                          type="number"
                          value={plan.price}
                          onChange={(e) => updatePlan({ price: Number(e.target.value) || 0 })}
                          className="w-full px-2.5 py-1.5 text-sm font-mono border border-neutral-200 rounded tabular-nums"
                        />
                        <input
                          type="text"
                          value={plan.duration}
                          onChange={(e) => updatePlan({ duration: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-200 rounded"
                        />
                        <textarea
                          rows={4}
                          value={plan.features.join('\n')}
                          onChange={(e) =>
                            updatePlan({
                              features: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Satu fitur per baris"
                          className="w-full px-2.5 py-1.5 text-xs border border-neutral-200 rounded"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* FAQ Editor */}
              <div className="bg-white border border-neutral-200 rounded-md p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-neutral-900">Daftar FAQ</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const nextFaq: FaqItem = {
                        id: `faq-${Date.now()}`,
                        question: '',
                        answer: '',
                      };
                      setSettings({ ...settings, faqs: [...settings.faqs, nextFaq] });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-neutral-200 rounded-md hover:border-neutral-400"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Tambah FAQ</span>
                  </button>
                </div>
                <div className="divide-y divide-neutral-200">
                  {settings.faqs.map((faq, idx) => (
                    <div key={faq.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const next = [...settings.faqs];
                            next[idx] = { ...next[idx], question: e.target.value };
                            setSettings({ ...settings, faqs: next });
                          }}
                          placeholder="Pertanyaan"
                          className="flex-1 px-3 py-1.5 text-sm font-medium border border-neutral-200 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              faqs: settings.faqs.filter((f) => f.id !== faq.id),
                            })
                          }
                          className="p-2 text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const next = [...settings.faqs];
                          next[idx] = { ...next[idx], answer: e.target.value };
                          setSettings({ ...settings, faqs: next });
                        }}
                        placeholder="Jawaban"
                        className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-md"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}

          {/* 6. PENGATURAN AKUN ADMIN */}
          {activeTab === 'account' && (
            <form
              onSubmit={handleSaveAdminAccount}
              className="max-w-lg bg-white border border-neutral-200 rounded-md p-6 space-y-4"
            >
              <div>
                <h1 className="text-base font-semibold text-neutral-900">Pengaturan Akun Admin</h1>
                <p className="text-xs text-neutral-500">
                  Ubah nama profil admin atau tetapkan kata sandi baru untuk login berbasis email.
                </p>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-neutral-600">Email Admin</label>
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  className="w-full px-3 py-2 text-sm bg-neutral-50 text-neutral-500 border border-neutral-200 rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-neutral-600">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-neutral-600">Nomor WhatsApp</label>
                <input
                  type="text"
                  value={accountPhone}
                  onChange={(e) => setAccountPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-neutral-200 rounded-md"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-neutral-600">
                  Kata Sandi Baru (Kosongkan jika tidak ingin mengganti)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={accountNewPassword}
                  onChange={(e) => setAccountNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-md"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{saving ? 'Menyimpan...' : 'Perbarui Akun'}</span>
              </button>
            </form>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
