import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { StuntingFacilityRecord } from '../types/stunting';
import { computeStuntingPersen } from '../utils/stuntingHelpers';

interface StuntingFacilityModalProps {
  isOpen: boolean;
  editingRecord: StuntingFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: StuntingFacilityRecord) => void;
}

export const StuntingFacilityModal: React.FC<StuntingFacilityModalProps> = ({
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
  const [desaKelurahan, setDesaKelurahan] = useState<number>(0);
  const [lakiLaki, setLakiLaki] = useState<number>(0);
  const [perempuan, setPerempuan] = useState<number>(0);
  const [sangatPendek, setSangatPendek] = useState<number>(0);
  const [pendek, setPendek] = useState<number>(0);
  const [normal, setNormal] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setDesaKelurahan(editingRecord.desaKelurahan);
      setLakiLaki(editingRecord.lakiLaki);
      setPerempuan(editingRecord.perempuan);
      setSangatPendek(editingRecord.sangatPendek);
      setPendek(editingRecord.pendek);
      setNormal(editingRecord.normal);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setDesaKelurahan(0);
      setLakiLaki(0);
      setPerempuan(0);
      setSangatPendek(0);
      setPendek(0);
      setNormal(0);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const totalDiukur = Math.max(0, lakiLaki) + Math.max(0, perempuan);
  const totalStunting = Math.max(0, sangatPendek) + Math.max(0, pendek);
  const prevalensi = computeStuntingPersen(totalStunting, totalDiukur);

  const handleKecamatanSelect = (selectedName: string) => {
    setKecamatan(selectedName);
    const match = existingKecamatanList.find(
      (k) => k.name.toLowerCase() === selectedName.trim().toLowerCase()
    );
    if (match) setKecamatanNo(match.no);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Puskesmas / Fasilitas Kesehatan wajib diisi.');
      return;
    }

    onSave({
      id: editingRecord
        ? editingRecord.id
        : `stunting-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      desaKelurahan: Math.max(0, Math.floor(desaKelurahan || 0)),
      lakiLaki: Math.max(0, Math.floor(lakiLaki || 0)),
      perempuan: Math.max(0, Math.floor(perempuan || 0)),
      sangatPendek: Math.max(0, Math.floor(sangatPendek || 0)),
      pendek: Math.max(0, Math.floor(pendek || 0)),
      normal: Math.max(0, Math.floor(normal || 0)),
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
              {editingRecord ? 'Edit Data Prevalensi Stunting' : 'Tambah Data Prevalensi Stunting'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui Format Rekapitulasi dan Sumber Data IKK 1.b.2.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
                list="stunting-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kopo"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="stunting-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Puskesmas</label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Nyompok"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1">Jml Desa</label>
              <input
                type="number"
                min={0}
                value={desaKelurahan}
                onChange={(e) => setDesaKelurahan(Math.max(0, Number(e.target.value)))}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Jumlah Balita Di Ukur (0–59 Bulan)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Laki-laki</label>
                <input
                  type="number"
                  min={0}
                  value={lakiLaki}
                  onChange={(e) => setLakiLaki(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Perempuan</label>
                <input
                  type="number"
                  min={0}
                  value={perempuan}
                  onChange={(e) => setPerempuan(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Total Diukur</label>
                <div className="flex h-[34px] items-center rounded border border-slate-200 bg-white px-2.5 text-sm font-mono-num font-semibold text-slate-900">
                  {totalDiukur.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-200 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Status Gizi PB/U atau TB/U
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Sangat Pendek</label>
                <input
                  type="number"
                  min={0}
                  value={sangatPendek}
                  onChange={(e) => setSangatPendek(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pendek</label>
                <input
                  type="number"
                  min={0}
                  value={pendek}
                  onChange={(e) => setPendek(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Jml Stunting</label>
                <div className="flex h-[34px] items-center rounded border border-slate-200 bg-slate-50 px-2.5 text-sm font-mono-num font-semibold text-slate-900">
                  {totalStunting.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Prevalensi</label>
                <div className="flex h-[34px] items-center rounded border border-slate-200 bg-slate-50 px-2.5 text-sm font-mono-num font-semibold text-teal-800">
                  {prevalensi.toFixed(2)}%
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Normal</label>
                <input
                  type="number"
                  min={0}
                  value={normal}
                  onChange={(e) => setNormal(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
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
              {editingRecord ? 'Simpan Perubahan' : 'Tambahkan Puskesmas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
