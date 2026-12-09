import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { SerangCrestSvg } from './SerangCrestSvg';
import {
  type AppUserProfile,
  getAuthStatus,
  loginWithCredentials,
  setupInitialAdmin,
} from '../authApi';

const LOGIN_BANNER_SRC = '/src/assets/images/login_dinkes_banner_1796744210309.jpg';
const SERANG_LOGO_SRC = '/assets/aistudio/logo_kab_serang_b40440ba.png';

interface LoginViewProps {
  onLoginSuccess: (user: AppUserProfile) => void;
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // First-run admin setup state
  const [setupUsername, setSetupUsername] = useState('admin');
  const [setupDisplayName, setSetupDisplayName] = useState('Administrator SIP-IKK');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [imageError, setImageError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const status = await getAuthStatus();
        if (active) {
          setNeedsSetup(status.needsSetup);
        }
      } catch {
        if (active) {
          setNeedsSetup(false);
        }
      } finally {
        if (active) {
          setCheckingStatus(false);
        }
      }
    };
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername || !password) {
      setErrorMsg('Masukkan username dan password Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const profile = await loginWithCredentials(cleanUsername, password);
      onLoginSuccess(profile);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal masuk ke aplikasi. Periksa username dan password Anda.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUsername = setupUsername.trim().toLowerCase();
    const cleanDisplay = setupDisplayName.trim();

    if (!/^[a-z0-9._-]{3,64}$/.test(cleanUsername)) {
      setErrorMsg(
        'Username minimal 3 karakter dan hanya boleh huruf kecil, angka, titik (.), garis bawah (_), atau tanda hubung (-).'
      );
      return;
    }
    if (!cleanDisplay) {
      setErrorMsg('Nama tampilan tidak boleh kosong.');
      return;
    }
    if (setupPassword.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const profile = await setupInitialAdmin({
        username: cleanUsername,
        displayName: cleanDisplay,
        password: setupPassword,
      });
      onLoginSuccess(profile);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal membuat akun Administrator.';
      setErrorMsg(message);
      if (message.toLowerCase().includes('sudah terdaftar')) {
        setNeedsSetup(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen md:h-screen w-full bg-sky-50 text-slate-900 grid grid-cols-1 md:grid-cols-12 md:overflow-hidden">
      {/* Left Column: Logo Header + Full-Height Visual Image */}
      <div className="flex flex-col min-h-0 border-b border-sky-200 bg-sky-100 md:col-span-6 lg:col-span-7 md:h-full md:border-b-0 md:border-r">
        <div className="flex items-center justify-start gap-3 border-b border-sky-200 bg-sky-100/80 px-4 py-2.5 text-left sm:px-6 md:py-3 shrink-0">
          {!logoError ? (
            <img
              src={SERANG_LOGO_SRC}
              alt="Logo Kabupaten Serang"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-10 w-auto shrink-0 object-contain md:h-11"
            />
          ) : (
            <SerangCrestSvg className="h-10 w-8 shrink-0 md:h-11 md:w-9" />
          )}
          <div className="text-left">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-800">
              Pemerintah Kabupaten Serang
            </p>
            <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Dinas Kesehatan
            </h1>
            <p className="text-[11px] font-semibold text-sky-700">
              Sistem Informasi Pelaporan IKK (SIP-IKK)
            </p>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 bg-sky-100">
          {!imageError ? (
            <img
              src={LOGIN_BANNER_SRC}
              alt="Suasana pelayanan dan penyusunan laporan kinerja Dinas Kesehatan Kabupaten Serang"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="block h-44 w-full object-cover object-center sm:h-52 md:absolute md:inset-0 md:h-full"
            />
          ) : (
            <div className="flex h-44 w-full flex-col items-center justify-center bg-gradient-to-br from-sky-100 via-sky-50 to-sky-200 p-6 text-center sm:h-52 md:h-full">
              <SerangCrestSvg className="h-14 w-12" />
              <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-sky-900">
                Dinas Kesehatan Kabupaten Serang
              </p>
              <p className="mt-1 text-[11px] text-sky-700">
                Sistem Informasi Pelaporan IKK (1.b.1 – 1.b.14)
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Full-Height Sign-In Panel */}
      <div className="flex flex-col justify-between min-h-0 bg-gradient-to-b from-sky-50/70 via-white to-sky-50 px-5 py-5 sm:px-8 md:col-span-6 lg:col-span-5 md:h-full md:overflow-y-auto md:px-8 md:py-6 lg:px-12 lg:py-8">
        <div className="my-auto w-full max-w-md mx-auto py-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700">
            {needsSetup ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            <span>{needsSetup ? 'Pengaturan Awal Administrator' : 'Akses Terautentikasi'}</span>
          </div>

          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {needsSetup ? 'Buat Akun Admin Pertama' : 'Masuk ke Aplikasi'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            {needsSetup
              ? 'Belum ada akun Administrator terdaftar. Tetapkan username dan password Admin utama untuk mulai mengelola SIP-IKK.'
              : 'Silakan masuk menggunakan username dan password Anda untuk mengakses pengisian data fasyankes, ringkasan capaian, dan cetak laporan resmi IKK.'}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-3.5 flex items-start gap-2 rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {checkingStatus ? (
            <div className="mt-5 flex items-center gap-2.5 rounded border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-slate-600">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600 shrink-0" />
              <span>Memeriksa status akun sistem...</span>
            </div>
          ) : needsSetup ? (
            <form onSubmit={handleSetupSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="setup-username"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Username Admin
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-sky-600" />
                    <input
                      id="setup-username"
                      type="text"
                      required
                      autoComplete="username"
                      maxLength={64}
                      value={setupUsername}
                      onChange={(e) => setSetupUsername(e.target.value.toLowerCase())}
                      placeholder="admin"
                      className="w-full rounded border border-sky-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="setup-display-name"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Nama Tampilan
                  </label>
                  <input
                    id="setup-display-name"
                    type="text"
                    required
                    maxLength={120}
                    value={setupDisplayName}
                    onChange={(e) => setSetupDisplayName(e.target.value)}
                    placeholder="Administrator SIP-IKK"
                    className="w-full rounded border border-sky-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="setup-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Password Admin (min. 6 karakter)
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-sky-600" />
                  <input
                    id="setup-password"
                    type={showSetupPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Buat password yang kuat"
                    className="w-full rounded border border-sky-300 bg-white py-2 pl-8 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPassword((v) => !v)}
                    aria-label={showSetupPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-sky-700"
                  >
                    {showSetupPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="setup-confirm-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-sky-600" />
                  <input
                    id="setup-confirm-password"
                    type={showSetupPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    autoComplete="new-password"
                    value={setupConfirmPassword}
                    onChange={(e) => setSetupConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full rounded border border-sky-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{isSubmitting ? 'Menyimpan Akun...' : 'Simpan & Masuk sebagai Admin'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Username
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-sky-600" />
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    maxLength={64}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    className="w-full rounded border border-sky-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-sky-600" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full rounded border border-sky-300 bg-white py-2 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-sky-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>{isSubmitting ? 'Memeriksa Akun...' : 'Masuk'}</span>
              </button>
            </form>
          )}
        </div>

        <div className="w-full max-w-md mx-auto pt-3 shrink-0">
          <div className="rounded-md border border-sky-200 bg-sky-100/60 p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
              <LogIn className="h-4 w-4 text-sky-700 shrink-0" />
              <span>Catatan Keamanan</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Gunakan username dan password resmi yang telah terdaftar. Pastikan Anda keluar setelah selesai menggunakan perangkat bersama.
            </p>
          </div>
          <p className="mt-2.5 text-center text-xs font-semibold text-sky-950">
            All rights reserved Bagian Perencanaan by cuepsoft
          </p>
        </div>
      </div>
    </div>
  );
}
