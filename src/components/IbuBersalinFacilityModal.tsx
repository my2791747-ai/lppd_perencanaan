import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { IbuBersalinFacilityRecord } from '../types/ibuBersalin';
import { computeIbuBersalinCapaian } from '../utils/ibuBersalinHelpers';
import { formatCapaianAngka } from '../utils/bblHelpers';

interface IbuBersalinFacilityModalProps {
  isOpen: boolean;
  editingRecord: IbuBersalinFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: IbuBersalinFacilityRecord) => void;
}

export const IbuBersalinFacilityModal: React.FC<IbuBersalinFacilityModalProps> = ({
  isOpen,
  editingRecord,
  existingKecamatanList,
  nextKecamatanNo,
  onClose,
  onSave,
}) => {
  const [kecamatanNo, setKecamatanNo] = useState<number>(nextKecamatanNo);
  const [kecamatan, setKecamatan] = useState<string>('');
  const [fasyankes, setFasyankes] = useState<string>('');
  const [persalinanNormal, setPersalinanNormal] = useState<number>(0);
  const [persalinanKomplikasi, setPersalinanKomplikasi] = useState<number>(0);
  const [autoJumlah, setAutoJumlah] = useState<boolean>(true);
  const [manualJumlah, setManualJumlah] = useState<number>(0);
  const [sasaranIbuBersalin, setSasaranIbuBersalin] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setPersalinanNormal(editingRecord.persalinanNormal);
      setPersalinanKomplikasi(editingRecord.persalinanKomplikasi);
      const sum = editingRecord.persalinanNormal + editingRecord.persalinanKomplikasi;
      setAutoJumlah(editingRecord.jumlahPelayanan === sum);
      setManualJumlah(editingRecord.jumlahPelayanan);
      setSasaranIbuBersalin(editingRecord.sasaranIbuBersalin);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setPersalinanNormal(0);
      setPersalinanKomplikasi(0);
      setAutoJumlah(true);
      setManualJumlah(0);
      setSasaranIbuBersalin(0);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const computedJumlah = autoJumlah
    ? Math.max(0, persalinanNormal) + Math.max(0, persalinanKomplikasi)
    : Math.max(0, manualJumlah);
  const previewCapaian = computeIbuBersalinCapaian(computedJumlah, sasaranIbuBersalin);

  const handleKecamatanSelect = (selectedName: string) => {
    setKecamatan(selectedName);
    const match = existingKecamatanList.find(
      (k) => k.name.toLowerCase() === selectedName.trim().toLowerCase()
    );
    if (match) {
      setKecamatanNo(match.no);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Rumah Sakit / Puskesmas wajib diisi.');
      return;
    }

    const record: IbuBersalinFacilityRecord = {
      id: editingRecord
        ? editingRecord.id
        : `ib-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      persalinanNormal: Math.max(0, Math.floor(persalinanNormal || 0)),
      persalinanKomplikasi: Math.max(0, Math.floor(persalinanKomplikasi || 0)),
      jumlahPelayanan: Math.max(0, Math.floor(computedJumlah)),
      sasaranIbuBersalin: Math.max(0, Math.floor(sasaranIbuBersalin || 0)),
      ket: ket.trim(),
    };

    onSave(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingRecord
                ? 'Edit Data Ibu Bersalin Fasyankes'
                : 'Tambah Data Ibu Bersalin Fasyankes'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui laporan Format Pembilang &amp; Penyebut IKK 1.b.4.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1">No. Kec</label>
              <input
                type="number"
                min={1}
                value={kecamatanNo}
                onChange={(e) => setKecamatanNo(Number(e.target.value))}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Kecamatan</label>
              <input
                type="text"
                list="ib-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="ib-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rumah Sakit / Puskesmas
              </label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Pematang"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Pelayanan Persalinan Sesuai Standar (Pembilang)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoJumlah}
                  onChange={(e) => setAutoJumlah(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Hitung otomatis (Normal + Komplikasi)
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Persalinan Normal</label>
                <input
                  type="number"
                  min={0}
                  value={persalinanNormal}
                  onChange={(e) => setPersalinanNormal(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Persalinan Komplikasi
                </label>
                <input
                  type="number"
                  min={0}
                  value={persalinanKomplikasi}
                  onChange={(e) => setPersalinanKomplikasi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Jumlah Pelayanan</label>
                <input
                  type="number"
                  min={0}
                  value={computedJumlah}
                  disabled={autoJumlah}
                  onChange={(e) => setManualJumlah(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-semibold disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded border border-slate-200 p-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jumlah Sasaran Ibu Bersalin (Penyebut)
              </label>
              <input
                type="number"
                min={0}
                value={sasaranIbuBersalin}
                onChange={(e) => setSasaranIbuBersalin(Math.max(0, Number(e.target.value)))}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
              <div className="mt-1.5 text-[11px] text-slate-500">
                Capaian pelayanan:{' '}
                <strong className="font-mono-num text-emerald-700">
                  {formatCapaianAngka(previewCapaian)}%
                </strong>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan (Ket — Format Penyebut)
              </label>
              <input
                type="text"
                value={ket}
                onChange={(e) => setKet(e.target.value)}
                placeholder="Kosongkan jika tidak ada"
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-300 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded bg-teal-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              {editingRecord ? 'Simpan Perubahan' : 'Tambahkan Fasyankes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
