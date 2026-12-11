import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { EDITORIAL_ASSETS } from '../constants/assets.ts';
import { SafeImage } from '../components/SafeImage.tsx';

export default function LoginPage() {
  const { profile, loginWithEmail, bootstrapAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [setupMode, setSetupMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      navigate(profile.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [profile, navigate]);

  useEffect(() => {
    fetch('/api/auth/bootstrap-status')
      .then((res) => res.json())
      .then((data) => {
        if (data.needsAdminSetup) {
          setNeedsAdminSetup(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (setupMode && needsAdminSetup) {
        const next = await bootstrapAdmin(fullName || 'Administrator', email, password);
        navigate(next.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      } else {
        const next = await loginWithEmail(email, password);
        navigate(next.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses autentikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Photography Column */}
      <div className="hidden lg:block lg:col-span-5 relative overflow-hidden bg-[#1C1917]">
        <SafeImage
          src={EDITORIAL_ASSETS.heroCouple}
          alt="JIGSA TECH Editorial Wedding"
          className="absolute inset-0 w-full h-full object-cover opacity-85"
          dark
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/25" />
        <div className="relative z-10 h-full p-10 flex flex-col justify-between text-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-white p-1 flex items-center justify-center shrink-0">
              <img
                src={EDITORIAL_ASSETS.brandLogo}
                alt="JIGSA TECH logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <Link to="/" className="font-serif text-2xl font-semibold tracking-tight block leading-none">
                JIGSA TECH
              </Link>
              <p className="text-[11px] tracking-[0.16em] text-[#FAF8F5]/75 mt-1">
                SMART DIGITAL SOLUTION
              </p>
            </div>
          </div>
          <div className="space-y-3 max-w-sm">
            <p className="font-serif text-3xl leading-snug">
              Kelola detail pernikahan, daftar tamu, dan ucapan doa dari satu ruang yang tenang.
            </p>
            <p className="text-xs text-[#FAF8F5]/75">
              Portal terpadu untuk Administrator platform dan Klien calon pengantin.
            </p>
          </div>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#57534E] hover:text-[#1C1917] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link to="/" className="lg:hidden inline-flex items-center gap-2">
            <img
              src={EDITORIAL_ASSETS.brandLogo}
              alt="JIGSA TECH logo"
              className="w-7 h-7 object-contain mix-blend-multiply shrink-0"
            />
            <span className="font-serif text-lg font-semibold text-[#1C1917] leading-none">
              JIGSA TECH
            </span>
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto py-8 sm:py-10 space-y-6 sm:space-y-8">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
              {setupMode && needsAdminSetup ? 'Siapkan Akun Admin Pertama' : 'Masuk ke Dasbor'}
            </h1>
            <p className="text-sm text-[#57534E]">
              {setupMode && needsAdminSetup
                ? 'Buat kredensial administrator utama untuk mulai mengelola tema dan akun klien.'
                : 'Masuk menggunakan email dan kata sandi yang terdaftar pada sistem JIGSA TECH.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-md"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {setupMode && needsAdminSetup && (
              <div className="space-y-1.5">
                <label htmlFor="fullName" className="block text-xs font-medium text-[#44403C]">
                  Nama Lengkap Admin
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Rendra Pratama"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm bg-white border border-[#1C1917]/18 rounded-md focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-[#44403C]">
                Alamat Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm bg-white border border-[#1C1917]/18 rounded-md focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-[#44403C]">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full min-h-[44px] pl-10 pr-10 py-2 text-sm bg-white border border-[#1C1917]/18 rounded-md focus:outline-none focus:border-[#1C1917]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917]"
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium bg-[#1C1917] text-[#FAF8F5] rounded-md hover:bg-[#332E2A] transition-colors disabled:opacity-60"
            >
              {submitting
                ? 'Memproses...'
                : setupMode && needsAdminSetup
                  ? 'Aktifkan Akun Admin'
                  : 'Masuk'}
            </button>
          </form>

          {needsAdminSetup && (
            <div className="pt-4 border-t border-[#1C1917]/10 text-center">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSetupMode((v) => !v);
                }}
                className="text-xs font-medium text-[#8C6A4A] hover:text-[#1C1917] underline underline-offset-4"
              >
                {setupMode
                  ? 'Kembali ke form masuk biasa'
                  : 'Belum ada akun admin? Siapkan akun admin pertama dengan email'}
              </button>
            </div>
          )}
        </div>

        <p className="text-xs text-[#78716C] text-center lg:text-left">
          Akses klien dibuat oleh administrator setelah konfirmasi paket undangan.
        </p>
      </div>
    </div>
  );
}
