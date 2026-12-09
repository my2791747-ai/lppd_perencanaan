import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BalitaFacilityRecord } from '../types/balita';
import { computeBalitaCapaian } from '../utils/balitaHelpers';
import { formatCapaianAngka } from '../utils/bblHelpers';

interface BalitaFacilityModalProps {
  isOpen: boolean;
  editingRecord: BalitaFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: BalitaFacilityRecord) => void;
}

export const BalitaFacilityModal: React.FC<BalitaFacilityModalProps> = ({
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
  const [dilayani12_23, setDilayani12_23] = useState<number>(0);
  const [dilayani24_35, setDilayani24_35] = useState<number>(0);
  const [dilayani36_59, setDilayani36_59] = useState<number>(0);
  const [sasaran12_23, setSasaran12_23] = useState<number>(0);
  const [sasaran24_35, setSasaran24_35] = useState<number>(0);
  const [sasaran36_59, setSasaran36_59] = useState<number>(0);
  const [syncSasaran, setSyncSasaran] = useState<boolean>(true);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setDilayani12_23(editingRecord.dilayani12_23);
      setDilayani24_35(editingRecord.dilayani24_35);
      setDilayani36_59(editingRecord.dilayani36_59);
      setSasaran12_23(editingRecord.sasaran12_23);
      setSasaran24_35(editingRecord.sasaran24_35);
      setSasaran36_59(editingRecord.sasaran36_59);
      setSyncSasaran(
        editingRecord.dilayani12_23 === editingRecord.sasaran12_23 &&
          editingRecord.dilayani24_35 === editingRecord.sasaran24_35 &&
          editingRecord.dilayani36_59 === editingRecord.sasaran36_59
      );
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setDilayani12_23(0);
      setDilayani24_35(0);
      setDilayani36_59(0);
      setSasaran12_23(0);
      setSasaran24_35(0);
      setSasaran36_59(0);
      setSyncSasaran(true);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const effSas12 = syncSasaran ? Math.max(0, dilayani12_23) : Math.max(0, sasaran12_23);
  const effSas24 = syncSasaran ? Math.max(0, dilayani24_35) : Math.max(0, sasaran24_35);
  const effSas36 = syncSasaran ? Math.max(0, dilayani36_59) : Math.max(0, sasaran36_59);

  const totalDilayani =
    Math.max(0, dilayani12_23) + Math.max(0, dilayani24_35) + Math.max(0, dilayani36_59);
  const totalSasaran = effSas12 + effSas24 + effSas36;
  const previewCapaian = computeBalitaCapaian(totalDilayani, totalSasaran);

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

    onSave({
      id: editingRecord
        ? editingRecord.id
        : `balita-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      dilayani12_23: Math.max(0, Math.floor(dilayani12_23 || 0)),
      dilayani24_35: Math.max(0, Math.floor(dilayani24_35 || 0)),
      dilayani36_59: Math.max(0, Math.floor(dilayani36_59 || 0)),
      sasaran12_23: Math.max(0, Math.floor(effSas12 || 0)),
      sasaran24_35: Math.max(0, Math.floor(effSas24 || 0)),
      sasaran36_59: Math.max(0, Math.floor(effSas36 || 0)),
      ket: ket.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingRecord
                ? 'Edit Data Pelayanan Kesehatan Balita'
                : 'Tambah Data Pelayanan Kesehatan Balita'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui Format Rekap &amp; Format Rincian IKK 1.b.6.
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
                list="balita-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="balita-kecamatan-datalist">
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
                placeholder="Contoh: Kragilan atau Pematang"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Balita Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </span>
              <span className="text-xs font-mono-num font-semibold text-slate-900">
                Total Dilayani: {totalDilayani.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 12-23 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={dilayani12_23}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value));
                    setDilayani12_23(v);
                    if (syncSasaran) setSasaran12_23(v);
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 24-35 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={dilayani24_35}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value));
                    setDilayani24_35(v);
                    if (syncSasaran) setSasaran24_35(v);
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 36-59 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={dilayani36_59}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value));
                    setDilayani36_59(v);
                    if (syncSasaran) setSasaran36_59(v);
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Jumlah Sasaran Balita
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncSasaran}
                  onChange={(e) => setSyncSasaran(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan Sasaran dengan Jumlah Dilayani (100%)
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 12-23 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={effSas12}
                  disabled={syncSasaran}
                  onChange={(e) => setSasaran12_23(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 24-35 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={effSas24}
                  disabled={syncSasaran}
                  onChange={(e) => setSasaran24_35(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Usia 36-59 Bulan</label>
                <input
                  type="number"
                  min={0}
                  value={effSas36}
                  disabled={syncSasaran}
                  onChange={(e) => setSasaran36_59(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-xs">
              <span className="text-slate-600">
                Total Sasaran: <strong className="font-mono-num">{totalSasaran.toLocaleString('id-ID')}</strong>
              </span>
              <span className="font-mono-num font-semibold text-emerald-700">
                Capaian: {formatCapaianAngka(previewCapaian)}%
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Keterangan (Ket)</label>
            <input
              type="text"
              value={ket}
              onChange={(e) => setKet(e.target.value)}
              placeholder="Kosongkan jika tidak ada"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
            />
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
