import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DmFacilityRecord } from '../types/diabetes';

interface DmFacilityModalProps {
  isOpen: boolean;
  editingRecord: DmFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: DmFacilityRecord) => void;
}

export const DmFacilityModal: React.FC<DmFacilityModalProps> = ({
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
  const [pemeriksaanKlinis, setPemeriksaanKlinis] = useState<number>(0);
  const [pemeriksaanPenunjang, setPemeriksaanPenunjang] = useState<number>(0);
  const [terapiNonFarmakologi, setTerapiNonFarmakologi] = useState<number>(0);
  const [terapiFarmakologi, setTerapiFarmakologi] = useState<number>(0);
  const [jumlahFasyankes, setJumlahFasyankes] = useState<number>(0);
  const [pendudukUsia15, setPendudukUsia15] = useState<number>(0);
  const [estimasiDm, setEstimasiDm] = useState<number>(0);
  const [syncStandar, setSyncStandar] = useState<boolean>(true);
  const [mergeFormat2Kecamatan, setMergeFormat2Kecamatan] = useState<boolean>(false);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setPemeriksaanKlinis(editingRecord.pemeriksaanKlinis);
      setPemeriksaanPenunjang(editingRecord.pemeriksaanPenunjang);
      setTerapiNonFarmakologi(editingRecord.terapiNonFarmakologi);
      setTerapiFarmakologi(editingRecord.terapiFarmakologi);
      setJumlahFasyankes(editingRecord.jumlahFasyankes);
      setPendudukUsia15(editingRecord.pendudukUsia15);
      setEstimasiDm(editingRecord.estimasiDm);
      const equalStandar =
        editingRecord.pemeriksaanKlinis === editingRecord.pemeriksaanPenunjang &&
        editingRecord.pemeriksaanPenunjang === editingRecord.terapiNonFarmakologi &&
        editingRecord.terapiNonFarmakologi === editingRecord.terapiFarmakologi &&
        editingRecord.terapiFarmakologi === editingRecord.jumlahFasyankes;
      setSyncStandar(equalStandar);
      setMergeFormat2Kecamatan(Boolean(editingRecord.mergeFormat2Kecamatan));
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setPemeriksaanKlinis(0);
      setPemeriksaanPenunjang(0);
      setTerapiNonFarmakologi(0);
      setTerapiFarmakologi(0);
      setJumlahFasyankes(0);
      setPendudukUsia15(0);
      setEstimasiDm(0);
      setSyncStandar(true);
      setMergeFormat2Kecamatan(false);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const handleKecamatanSelect = (selectedName: string) => {
    setKecamatan(selectedName);
    const match = existingKecamatanList.find(
      (k) => k.name.toLowerCase() === selectedName.trim().toLowerCase()
    );
    if (match) {
      setKecamatanNo(match.no);
    }
  };

  const handleKlinisChange = (val: number) => {
    const clean = Math.max(0, Math.floor(val || 0));
    setPemeriksaanKlinis(clean);
    if (syncStandar) {
      setPemeriksaanPenunjang(clean);
      setTerapiNonFarmakologi(clean);
      setTerapiFarmakologi(clean);
      setJumlahFasyankes(clean);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Fasyankes (Puskesmas / Klinik / RS) wajib diisi.');
      return;
    }

    const record: DmFacilityRecord = {
      id: editingRecord
        ? editingRecord.id
        : `dm-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      pemeriksaanKlinis: Math.max(0, Math.floor(pemeriksaanKlinis || 0)),
      pemeriksaanPenunjang: Math.max(0, Math.floor(pemeriksaanPenunjang || 0)),
      terapiNonFarmakologi: Math.max(0, Math.floor(terapiNonFarmakologi || 0)),
      terapiFarmakologi: Math.max(0, Math.floor(terapiFarmakologi || 0)),
      jumlahFasyankes: Math.max(0, Math.floor(jumlahFasyankes || 0)),
      pendudukUsia15: Math.max(0, Math.floor(pendudukUsia15 || 0)),
      estimasiDm: Math.max(0, Math.floor(estimasiDm || 0)),
      mergeFormat2Kecamatan,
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
              {editingRecord ? 'Edit Data Fasyankes DM' : 'Tambah Data Fasyankes DM Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui laporan IKK 1.b.11 dan IKK 1.b.8.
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
                list="dm-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Bojonegara"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="dm-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Fasyankes (Puskesmas / Klinik / RS)
              </label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Puskesmas Bojonegara"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Pelayanan Kesehatan DM Sesuai Standar (IKK 1.b.11)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncStandar}
                  onChange={(e) => setSyncStandar(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan seluruh 4 komponen pelayanan &amp; jumlah
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pem. Klinis</label>
                <input
                  type="number"
                  min={0}
                  value={pemeriksaanKlinis}
                  onChange={(e) => handleKlinisChange(Number(e.target.value))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pem. Penunjang</label>
                <input
                  type="number"
                  min={0}
                  value={pemeriksaanPenunjang}
                  disabled={syncStandar}
                  onChange={(e) => setPemeriksaanPenunjang(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Non Farmakologi</label>
                <input
                  type="number"
                  min={0}
                  value={terapiNonFarmakologi}
                  disabled={syncStandar}
                  onChange={(e) => setTerapiNonFarmakologi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Farmakologi</label>
                <input
                  type="number"
                  min={0}
                  value={terapiFarmakologi}
                  disabled={syncStandar}
                  onChange={(e) => setTerapiFarmakologi(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Jml Fasyankes</label>
                <input
                  type="number"
                  min={0}
                  value={jumlahFasyankes}
                  disabled={syncStandar}
                  onChange={(e) => setJumlahFasyankes(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Data Penduduk &amp; Estimasi DM (IKK 1.b.8)
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Penduduk Usia ≥ 15 Tahun
                </label>
                <input
                  type="number"
                  min={0}
                  value={pendudukUsia15}
                  onChange={(e) => setPendudukUsia15(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Estimasi Penderita DM
                </label>
                <input
                  type="number"
                  min={0}
                  value={estimasiDm}
                  onChange={(e) => setEstimasiDm(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Keterangan (Ket)</label>
                <input
                  type="text"
                  value={ket}
                  onChange={(e) => setKet(e.target.value)}
                  placeholder="Kosongkan jika tidak ada"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={mergeFormat2Kecamatan}
                onChange={(e) => setMergeFormat2Kecamatan(e.target.checked)}
                className="rounded border-slate-300 text-teal-700"
              />
              Gabungkan sel Penduduk &amp; Estimasi pada tingkat Kecamatan di Format 2 (seperti Bojonegara)
            </label>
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
