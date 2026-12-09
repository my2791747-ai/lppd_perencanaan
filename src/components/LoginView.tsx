import { useState } from 'react';
import { AlertCircle, Lock, LogIn } from 'lucide-react';
import { SerangCrestSvg } from './SerangCrestSvg';
import { loginWithGoogle } from '../firebase';

const LOGIN_BANNER_SRC = '/src/assets/images/login_dinkes_banner_1796744210309.jpg';
const SERANG_LOGO_SRC = '/assets/aistudio/logo_kab_serang_b40440ba.png';

function formatAuthErrorMessage(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai. Silakan coba lagi.';
    case 'auth/popup-blocked':
      return 'Browser memblokir jendela login pop-up. Izinkan pop-up untuk situs ini lalu coba kembali.';
    case 'auth/cancelled-popup-request':
      return 'Permintaan login sebelumnya dibatalkan. Silakan klik tombol masuk kembali.';
    case 'auth/network-request-failed':
      return 'Koneksi jaringan bermasalah. Periksa sambungan internet Anda dan ulangi.';
    case 'auth/unauthorized-domain':
      return 'Domain aplikasi belum diizinkan pada konfigurasi Firebase Authentication.';
    default:
      return 'Gagal masuk dengan akun Google. Silakan coba beberapa saat lagi.';
  }
}

export function LoginView() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [imageError, setImageError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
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
            <Lock className="h-3.5 w-3.5" />
            <span>Akses Terautentikasi</span>
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Masuk ke Aplikasi
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            Silakan masuk menggunakan akun Google Anda untuk mengakses pengisian data fasyankes, ringkasan capaian, dan cetak laporan resmi IKK.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-5">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2.5 rounded border border-sky-300 bg-sky-100/70 px-4 py-2.5 text-sm font-semibold text-sky-950 transition-colors hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{isSubmitting ? 'Memproses Masuk...' : 'Masuk dengan Google'}</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto pt-3 shrink-0">
          <div className="rounded-md border border-sky-200 bg-sky-100/60 p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
              <LogIn className="h-4 w-4 text-sky-700 shrink-0" />
              <span>Catatan Keamanan</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              Sesi login terhubung melalui autentikasi Google terverifikasi. Pastikan Anda keluar setelah selesai menggunakan perangkat bersama.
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
