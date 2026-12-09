import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PendidikanDasarFacilityRecord } from '../types/pendidikanDasar';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { computePddCapaian } from '../utils/pendidikanDasarHelpers';

interface PendidikanDasarFacilityModalProps {
  isOpen: boolean;
  editingRecord: PendidikanDasarFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: PendidikanDasarFacilityRecord) => void;
}

export const PendidikanDasarFacilityModal: React.FC<PendidikanDasarFacilityModalProps> = ({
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
  const [diSekolah, setDiSekolah] = useState<number>(0);
  const [diPanti, setDiPanti] = useState<number>(0);
  const [sasaran, setSasaran] = useState<number>(0);
  const [syncSasaran, setSyncSasaran] = useState<boolean>(true);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setDiSekolah(editingRecord.diSekolah);
      setDiPanti(editingRecord.diPanti);
      setSasaran(editingRecord.sasaran);
      setSyncSasaran(
        editingRecord.diSekolah + editingRecord.diPanti === editingRecord.sasaran
      );
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setDiSekolah(0);
      setDiPanti(0);
      setSasaran(0);
      setSyncSasaran(true);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const totalDilayani = Math.max(0, diSekolah) + Math.max(0, diPanti);
  const effectiveSasaran = syncSasaran ? totalDilayani : Math.max(0, sasaran);
  const previewCapaian = computePddCapaian(totalDilayani, effectiveSasaran);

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
        : `pdd-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      diSekolah: Math.max(0, Math.floor(diSekolah || 0)),
      diPanti: Math.max(0, Math.floor(diPanti || 0)),
      sasaran: Math.max(0, Math.floor(effectiveSasaran || 0)),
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
                ? 'Edit Data Pelayanan Usia Pendidikan Dasar'
                : 'Tambah Data Pelayanan Usia Pendidikan Dasar'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui Format Rekap &amp; Format Rincian IKK 1.b.7.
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
                list="pdd-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="pdd-kecamatan-datalist">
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
                Rincian Anak Usia Pendidikan Dasar Dilayani Standar
              </span>
              <span className="text-xs font-mono-num font-semibold text-slate-900">
                Total Dilayani: {totalDilayani.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Di Sekolah / Madrasah / Pondok Pesantren
                </label>
                <input
                  type="number"
                  min={0}
                  value={diSekolah}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value));
                    setDiSekolah(v);
                    if (syncSasaran) setSasaran(v + Math.max(0, diPanti));
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Di Panti/LKSA, Lapas/LPKA, &amp; Posyandu Remaja
                </label>
                <input
                  type="number"
                  min={0}
                  value={diPanti}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value));
                    setDiPanti(v);
                    if (syncSasaran) setSasaran(Math.max(0, diSekolah) + v);
                  }}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Sasaran &amp; Capaian
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncSasaran}
                  onChange={(e) => setSyncSasaran(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan Sasaran dengan Total Dilayani (100%)
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Jumlah Sasaran Anak Usia Pendidikan Dasar
                </label>
                <input
                  type="number"
                  min={0}
                  value={effectiveSasaran}
                  disabled={syncSasaran}
                  onChange={(e) => setSasaran(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Capaian (%)</label>
                <div className="flex h-[34px] items-center rounded border border-slate-200 bg-white px-2.5 text-sm font-mono-num font-semibold text-emerald-700">
                  {formatCapaianAngka(previewCapaian)}%
                </div>
              </div>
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
