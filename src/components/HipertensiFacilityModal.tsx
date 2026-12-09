import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { HipertensiFacilityRecord } from '../types/hipertensi';

interface HipertensiFacilityModalProps {
  isOpen: boolean;
  editingRecord: HipertensiFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: HipertensiFacilityRecord) => void;
}

export const HipertensiFacilityModal: React.FC<HipertensiFacilityModalProps> = ({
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
  const [pengukuranTekananDarah, setPengukuranTekananDarah] = useState<number>(0);
  const [edukasiNonFarmakologi, setEdukasiNonFarmakologi] = useState<number>(0);
  const [pelayananFarmakologi, setPelayananFarmakologi] = useState<number>(0);
  const [konselingKepatuhan, setKonselingKepatuhan] = useState<number>(0);
  const [jumlahFasyankes, setJumlahFasyankes] = useState<number>(0);
  const [syncStandard, setSyncStandard] = useState<boolean>(true);
  const [pendudukUsia15, setPendudukUsia15] = useState<number>(0);
  const [estimasiHipertensi, setEstimasiHipertensi] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setSubGroup(editingRecord.subGroup);
      setFasyankes(editingRecord.fasyankes);
      setPengukuranTekananDarah(editingRecord.pengukuranTekananDarah);
      setEdukasiNonFarmakologi(editingRecord.edukasiNonFarmakologi);
      setPelayananFarmakologi(editingRecord.pelayananFarmakologi);
      setKonselingKepatuhan(editingRecord.konselingKepatuhan);
      setJumlahFasyankes(editingRecord.jumlahFasyankes);
      setSyncStandard(
        editingRecord.pengukuranTekananDarah === editingRecord.jumlahFasyankes &&
          editingRecord.edukasiNonFarmakologi === editingRecord.jumlahFasyankes &&
          editingRecord.pelayananFarmakologi === editingRecord.jumlahFasyankes &&
          editingRecord.konselingKepatuhan === editingRecord.jumlahFasyankes
      );
      setPendudukUsia15(editingRecord.pendudukUsia15);
      setEstimasiHipertensi(editingRecord.estimasiHipertensi);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setSubGroup('');
      setFasyankes('');
      setPengukuranTekananDarah(0);
      setEdukasiNonFarmakologi(0);
      setPelayananFarmakologi(0);
      setKonselingKepatuhan(0);
      setJumlahFasyankes(0);
      setSyncStandard(true);
      setPendudukUsia15(0);
      setEstimasiHipertensi(0);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const handleKecamatanSelect = (selectedName: string) => {
    setKecamatan(selectedName);
    if (!subGroup.trim() || subGroup === kecamatan) {
      setSubGroup(selectedName);
    }
    const match = existingKecamatanList.find(
      (k) => k.name.toLowerCase() === selectedName.trim().toLowerCase()
    );
    if (match) {
      setKecamatanNo(match.no);
    }
  };

  const handleBaseValueChange = (val: number) => {
    const clean = Math.max(0, Number(val) || 0);
    setJumlahFasyankes(clean);
    if (syncStandard) {
      setPengukuranTekananDarah(clean);
      setEdukasiNonFarmakologi(clean);
      setPelayananFarmakologi(clean);
      setKonselingKepatuhan(clean);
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

    const base = Math.max(0, Math.floor(jumlahFasyankes || 0));

    onSave({
      id: editingRecord
        ? editingRecord.id
        : `ht-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      subGroup: subGroup.trim() || kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      pengukuranTekananDarah: syncStandard
        ? base
        : Math.max(0, Math.floor(pengukuranTekananDarah || 0)),
      edukasiNonFarmakologi: syncStandard
        ? base
        : Math.max(0, Math.floor(edukasiNonFarmakologi || 0)),
      pelayananFarmakologi: syncStandard
        ? base
        : Math.max(0, Math.floor(pelayananFarmakologi || 0)),
      konselingKepatuhan: syncStandard
        ? base
        : Math.max(0, Math.floor(konselingKepatuhan || 0)),
      jumlahFasyankes: base,
      pendudukUsia15: Math.max(0, Math.floor(pendudukUsia15 || 0)),
      estimasiHipertensi: Math.max(0, Math.floor(estimasiHipertensi || 0)),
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
                ? 'Edit Data Pelayanan Hipertensi'
                : 'Tambah Fasyankes Pelayanan Hipertensi'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui Format Pembilang (IKK 1.b.10) dan Penyebut (IKK 1.b.8).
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
                list="ht-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Cikande"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="ht-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sub-Kelompok Wilayah (Merge Kolom)
              </label>
              <input
                type="text"
                value={subGroup}
                onChange={(e) => setSubGroup(e.target.value)}
                placeholder="Sama dengan Kecamatan (atau mis. Nyompok / Pematang)"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fasyankes (Puskesmas / Klinik)
            </label>
            <input
              type="text"
              value={fasyankes}
              onChange={(e) => setFasyankes(e.target.value)}
              placeholder="Contoh: Puskesmas Cikande atau Klinik Gandi Medika"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Format Pembilang — Penderita Hipertensi Dilayani Standar
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncStandard}
                  onChange={(e) => setSyncStandard(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan 4 layanan dengan Jumlah Fasyankes
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jumlah (Fasyankes)
              </label>
              <input
                type="number"
                min={0}
                value={jumlahFasyankes}
                onChange={(e) => handleBaseValueChange(Number(e.target.value))}
                className="w-full max-w-xs rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-semibold focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Pengukuran Tekanan Darah
                </label>
                <input
                  type="number"
                  min={0}
                  value={syncStandard ? jumlahFasyankes : pengukuranTekananDarah}
                  disabled={syncStandard}
                  onChange={(e) => setPengukuranTekananDarah(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Edukasi Non Farmakologi
                </label>
                <input
                  type="number"
                  min={0}
                  value={syncStandard ? jumlahFasyankes : edukasiNonFarmakologi}
                  disabled={syncStandard}
                  onChange={(e) => setEdukasiNonFarmakologi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Pelayanan Farmakologi
                </label>
                <input
                  type="number"
                  min={0}
                  value={syncStandard ? jumlahFasyankes : pelayananFarmakologi}
                  disabled={syncStandard}
                  onChange={(e) => setPelayananFarmakologi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Konseling Kepatuhan Terapi
                </label>
                <input
                  type="number"
                  min={0}
                  value={syncStandard ? jumlahFasyankes : konselingKepatuhan}
                  disabled={syncStandard}
                  onChange={(e) => setKonselingKepatuhan(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num disabled:bg-slate-100 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Format Penyebut — Penduduk ≥ 15 Tahun &amp; Estimasi Hipertensi
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Jumlah Penduduk Usia ≥ 15 Tahun
                </label>
                <input
                  type="number"
                  min={0}
                  value={pendudukUsia15}
                  onChange={(e) => setPendudukUsia15(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Estimasi Jumlah Penderita Hipertensi
                </label>
                <input
                  type="number"
                  min={0}
                  value={estimasiHipertensi}
                  onChange={(e) => setEstimasiHipertensi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Untuk klinik tambahan dalam sub-kelompok wilayah kerja yang sama, isi Penduduk &amp; Estimasi dengan 0 agar tidak terhitung ganda.
            </p>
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
