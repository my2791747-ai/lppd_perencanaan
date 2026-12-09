import React, { useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { ReportHeaderSettings } from '../types/report';
import { SerangCrestSvg } from './SerangCrestSvg';

interface SettingsViewProps {
  header: ReportHeaderSettings;
  onChange: (next: ReportHeaderSettings) => void;
  onResetDefault: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  header,
  onChange,
  onResetDefault,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const updateField = <K extends keyof ReportHeaderSettings>(
    key: K,
    value: ReportHeaderSettings[K]
  ) => {
    onChange({ ...header, [key]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateField('customLogoDataUrl', String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Identitas Kop Surat &amp; Pejabat Penandatangan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh perubahan kop surat, nomor IKK, dan penandatangan langsung diterapkan pada keempat format laporan.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600">Kembalikan default Kab. Serang?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDefault();
                  setConfirmReset(false);
                }}
                className="rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-slate-300 px-2.5 py-1 text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default Kab. Serang
            </button>
          )}
        </div>

        {/* Logo & Kop */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="md:col-span-1 space-y-2">
            <div className="text-xs font-medium text-slate-700">Logo Daerah / Instansi</div>
            <div className="flex h-32 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 p-3">
              {header.customLogoDataUrl ? (
                <img
                  src={header.customLogoDataUrl}
                  alt="Logo Daerah"
                  className="max-h-24 object-contain"
                />
              ) : (
                <SerangCrestSvg className="h-24 w-20" />
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                Unggah Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {header.customLogoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateField('customLogoDataUrl', undefined)}
                  className="text-xs text-slate-500 hover:text-red-600"
                >
                  Pakai Lambang Bawaan
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pemerintah Daerah (Baris 1 Kop)
              </label>
              <input
                type="text"
                value={header.pemerintahDaerah}
                onChange={(e) => updateField('pemerintahDaerah', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Dinas / Instansi (Baris 2 Kop)
              </label>
              <input
                type="text"
                value={header.namaDinas}
                onChange={(e) => updateField('namaDinas', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Wilayah Judul Laporan
              </label>
              <input
                type="text"
                value={header.kabupatenHeader}
                onChange={(e) => updateField('kabupatenHeader', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alamat Baris 1
              </label>
              <input
                type="text"
                value={header.alamatBaris1}
                onChange={(e) => updateField('alamatBaris1', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alamat Baris 2
              </label>
              <input
                type="text"
                value={header.alamatBaris2}
                onChange={(e) => updateField('alamatBaris2', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Resmi</label>
              <input
                type="text"
                value={header.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kode IKK</label>
              <input
                type="text"
                value={header.kodeIkk}
                onChange={(e) => updateField('kodeIkk', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Pejabat Penandatangan */}
        <div className="border-t border-slate-200 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700 mb-3">
            Blok Tanda Tangan Pejabat
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kota Surat</label>
              <input
                type="text"
                value={header.kotaSurat}
                onChange={(e) => updateField('kotaSurat', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Surat</label>
              <input
                type="text"
                value={header.tanggalSurat}
                onChange={(e) => updateField('tanggalSurat', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan Baris 1</label>
              <input
                type="text"
                value={header.jabatanBaris1}
                onChange={(e) => updateField('jabatanBaris1', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan Baris 2</label>
              <input
                type="text"
                value={header.jabatanBaris2}
                onChange={(e) => updateField('jabatanBaris2', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Pejabat</label>
              <input
                type="text"
                value={header.namaPejabat}
                onChange={(e) => updateField('namaPejabat', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Pangkat / Golongan
              </label>
              <input
                type="text"
                value={header.pangkatGolongan}
                onChange={(e) => updateField('pangkatGolongan', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">NIP</label>
              <input
                type="text"
                value={header.nip}
                onChange={(e) => updateField('nip', e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
