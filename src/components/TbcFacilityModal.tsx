import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TbcFacilityRecord } from '../types/tbc';

interface TbcFacilityModalProps {
  isOpen: boolean;
  editingRecord: TbcFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: TbcFacilityRecord) => void;
}

export const TbcFacilityModal: React.FC<TbcFacilityModalProps> = ({
  isOpen,
  editingRecord,
  existingKecamatanList,
  nextKecamatanNo,
  onClose,
  onSave,
}) => {
  const [kecamatanNo, setKecamatanNo] = useState<number>(nextKecamatanNo);
  const [kecamatan, setKecamatan] = useState<string>('');
  const [subGroup, setSubGroup] = useState<string>('');
  const [fasyankes, setFasyankes] = useState<string>('');
  const [pemeriksaanKlinis, setPemeriksaanKlinis] = useState<number>(0);
  const [pemeriksaanPenunjang, setPemeriksaanPenunjang] = useState<number>(0);
  const [edukasi, setEdukasi] = useState<number>(0);
  const [autoJumlah, setAutoJumlah] = useState<boolean>(true);
  const [manualJumlah, setManualJumlah] = useState<number>(0);
  const [syncPerkiraan, setSyncPerkiraan] = useState<boolean>(true);
  const [perkiraanTerduga, setPerkiraanTerduga] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setSubGroup(editingRecord.subGroup || '');
      setFasyankes(editingRecord.fasyankes);
      setPemeriksaanKlinis(editingRecord.pemeriksaanKlinis);
      setPemeriksaanPenunjang(editingRecord.pemeriksaanPenunjang);
      setEdukasi(editingRecord.edukasi);
      const sum =
        editingRecord.pemeriksaanKlinis +
        editingRecord.pemeriksaanPenunjang +
        editingRecord.edukasi;
      setAutoJumlah(editingRecord.jumlahFasyankes === sum);
      setManualJumlah(editingRecord.jumlahFasyankes);
      setSyncPerkiraan(editingRecord.perkiraanTerduga === editingRecord.jumlahFasyankes);
      setPerkiraanTerduga(editingRecord.perkiraanTerduga);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setSubGroup('');
      setFasyankes('');
      setPemeriksaanKlinis(0);
      setPemeriksaanPenunjang(0);
      setEdukasi(0);
      setAutoJumlah(true);
      setManualJumlah(0);
      setSyncPerkiraan(true);
      setPerkiraanTerduga(0);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const computedJumlah = autoJumlah
    ? Math.max(0, pemeriksaanKlinis) + Math.max(0, pemeriksaanPenunjang) + Math.max(0, edukasi)
    : Math.max(0, manualJumlah);

  const effectivePerkiraan = syncPerkiraan ? computedJumlah : Math.max(0, perkiraanTerduga);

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
      setError('Nama Fasyankes wajib diisi.');
      return;
    }

    const record: TbcFacilityRecord = {
      id: editingRecord
        ? editingRecord.id
        : `tbc-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      subGroup: subGroup.trim() || undefined,
      fasyankes: fasyankes.trim(),
      pemeriksaanKlinis: Math.max(0, Math.floor(pemeriksaanKlinis || 0)),
      pemeriksaanPenunjang: Math.max(0, Math.floor(pemeriksaanPenunjang || 0)),
      edukasi: Math.max(0, Math.floor(edukasi || 0)),
      jumlahFasyankes: Math.max(0, Math.floor(computedJumlah)),
      perkiraanTerduga: Math.max(0, Math.floor(effectivePerkiraan)),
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
              {editingRecord ? 'Edit Data Fasyankes TBC' : 'Tambah Data Fasyankes TBC Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui laporan Format 1 (Pembilang) dan Format 2 (Perkiraan) IKK 1.b.13.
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
                list="tbc-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="tbc-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fasyankes (Puskesmas / Klinik / RS / DPM)
              </label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Puskesmas Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sub-kelompok Wilayah (Opsional)
              </label>
              <input
                type="text"
                value={subGroup}
                onChange={(e) => setSubGroup(e.target.value)}
                placeholder="Contoh: Wilayah PKM Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Isi bila subtotal Kecamatan dipisah per wilayah puskesmas dalam satu nomor urut.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan (Ket)
              </label>
              <input
                type="text"
                value={ket}
                onChange={(e) => setKet(e.target.value)}
                placeholder="Kosongkan jika tidak ada"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Jumlah Orang Terduga TBC (Format 1)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoJumlah}
                  onChange={(e) => setAutoJumlah(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Hitung otomatis (Klinis + Penunjang + Edukasi)
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pemeriksaan Klinis</label>
                <input
                  type="number"
                  min={0}
                  value={pemeriksaanKlinis}
                  onChange={(e) => setPemeriksaanKlinis(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pemeriksaan Penunjang</label>
                <input
                  type="number"
                  min={0}
                  value={pemeriksaanPenunjang}
                  onChange={(e) => setPemeriksaanPenunjang(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Edukasi</label>
                <input
                  type="number"
                  min={0}
                  value={edukasi}
                  onChange={(e) => setEdukasi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Jumlah (Fasyankes)</label>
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

          <div className="rounded border border-slate-200 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Perkiraan Terduga Tuberkulosis (Format 2)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncPerkiraan}
                  onChange={(e) => setSyncPerkiraan(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                Samakan dengan Jumlah (Fasyankes)
              </label>
            </div>
            <div>
              <input
                type="number"
                min={0}
                value={effectivePerkiraan}
                disabled={syncPerkiraan}
                onChange={(e) => setPerkiraanTerduga(Math.max(0, Number(e.target.value)))}
                className="w-full max-w-xs rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-600 focus:border-teal-600 focus:outline-none"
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
