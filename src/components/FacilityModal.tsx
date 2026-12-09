import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ALL_RISK_GROUPS,
  DEFAULT_RISK_GROUPS,
  FacilityRecord,
  RiskGroup,
  ServiceStatus,
} from '../types/report';

interface FacilityModalProps {
  isOpen: boolean;
  editingRecord: FacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: FacilityRecord) => void;
}

export const FacilityModal: React.FC<FacilityModalProps> = ({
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
  const [edukasi, setEdukasi] = useState<number>(0);
  const [skrining, setSkrining] = useState<number>(0);
  const [jumlahTerlayani, setJumlahTerlayani] = useState<number>(0);
  const [jumlahResiko, setJumlahResiko] = useState<number>(0);
  const [syncNumbers, setSyncNumbers] = useState<boolean>(true);
  const [kelompokResiko, setKelompokResiko] = useState<RiskGroup[]>([...DEFAULT_RISK_GROUPS]);
  const [statusPelayanan, setStatusPelayanan] = useState<ServiceStatus>('Sudah Terlayani');
  const [layananKT, setLayananKT] = useState<boolean>(true);
  const [layananPDP, setLayananPDP] = useState<boolean>(true);
  const [ketFormat1, setKetFormat1] = useState<string>('');
  const [ketFormat4, setKetFormat4] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setEdukasi(editingRecord.edukasi);
      setSkrining(editingRecord.skrining);
      setJumlahTerlayani(editingRecord.jumlahTerlayani);
      setJumlahResiko(editingRecord.jumlahResiko);
      const allEqual =
        editingRecord.edukasi === editingRecord.skrining &&
        editingRecord.skrining === editingRecord.jumlahTerlayani &&
        editingRecord.jumlahTerlayani === editingRecord.jumlahResiko;
      setSyncNumbers(allEqual);
      setKelompokResiko(editingRecord.kelompokResiko);
      setStatusPelayanan(editingRecord.statusPelayanan);
      setLayananKT(editingRecord.layananKT);
      setLayananPDP(editingRecord.layananPDP);
      setKetFormat1(editingRecord.ketFormat1 || '');
      setKetFormat4(editingRecord.ketFormat4 || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setEdukasi(0);
      setSkrining(0);
      setJumlahTerlayani(0);
      setJumlahResiko(0);
      setSyncNumbers(true);
      setKelompokResiko([...DEFAULT_RISK_GROUPS]);
      setStatusPelayanan('Sudah Terlayani');
      setLayananKT(true);
      setLayananPDP(true);
      setKetFormat1('');
      setKetFormat4('');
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

  const handleEdukasiChange = (val: number) => {
    const clean = Math.max(0, Math.floor(val || 0));
    setEdukasi(clean);
    if (syncNumbers) {
      setSkrining(clean);
      setJumlahTerlayani(clean);
      setJumlahResiko(clean);
    }
  };

  const handleTogglePDP = (checked: boolean) => {
    setLayananPDP(checked);
    if (!checked && !ketFormat4.trim()) {
      setKetFormat4('Belum PDP');
    } else if (checked && ketFormat4.trim() === 'Belum PDP') {
      setKetFormat4('');
    }
  };

  const toggleRiskGroup = (group: RiskGroup) => {
    setKelompokResiko((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Fasyankes (Puskesmas / RS) wajib diisi.');
      return;
    }

    const record: FacilityRecord = {
      id: editingRecord ? editingRecord.id : `fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      edukasi: Math.max(0, Math.floor(edukasi || 0)),
      skrining: Math.max(0, Math.floor(skrining || 0)),
      jumlahTerlayani: Math.max(0, Math.floor(jumlahTerlayani || 0)),
      jumlahResiko: Math.max(0, Math.floor(jumlahResiko || 0)),
      kelompokResiko: kelompokResiko.length > 0 ? kelompokResiko : ['Ibu Hamil'],
      statusPelayanan,
      layananKT,
      layananPDP,
      ketFormat1: ketFormat1.trim(),
      ketFormat4: ketFormat4.trim(),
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
              {editingRecord ? 'Edit Data Fasyankes' : 'Tambah Data Fasyankes Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui keempat format laporan IKK 1.b.14.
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
                list="kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Ciruas"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rumah Sakit / Puskesmas (Fasyankes)
              </label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Ciruas atau RS Hermina Ciruas"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Capaian Pelayanan &amp; Sasaran
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncNumbers}
                  onChange={(e) => setSyncNumbers(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan nilai Edukasi, Skrining, Terlayani &amp; Sasaran (100%)
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Edukasi</label>
                <input
                  type="number"
                  min={0}
                  value={edukasi}
                  onChange={(e) => handleEdukasiChange(Number(e.target.value))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Skrining</label>
                <input
                  type="number"
                  min={0}
                  value={skrining}
                  disabled={syncNumbers}
                  onChange={(e) => setSkrining(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Jml Terlayani</label>
                <input
                  type="number"
                  min={0}
                  value={jumlahTerlayani}
                  disabled={syncNumbers}
                  onChange={(e) => setJumlahTerlayani(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Sasaran Resiko HIV</label>
                <input
                  type="number"
                  min={0}
                  value={jumlahResiko}
                  disabled={syncNumbers}
                  onChange={(e) => setJumlahResiko(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num disabled:bg-slate-100 disabled:text-slate-500 focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Kelompok Resiko (Format 4)
              </label>
              <div className="grid grid-cols-2 gap-1.5 rounded border border-slate-200 p-3">
                {ALL_RISK_GROUPS.map((group) => (
                  <label
                    key={group}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={kelompokResiko.includes(group)}
                      onChange={() => toggleRiskGroup(group)}
                      className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                    />
                    {group}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status Pelayanan
                </label>
                <select
                  value={statusPelayanan}
                  onChange={(e) => setStatusPelayanan(e.target.value as ServiceStatus)}
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="Sudah Terlayani">Sudah Terlayani</option>
                  <option value="Sebagian Terlayani">Sebagian Terlayani</option>
                  <option value="Belum Terlayani">Belum Terlayani</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Jenis Pelayanan
                </label>
                <div className="space-y-1.5 rounded border border-slate-200 p-2.5">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layananKT}
                      onChange={(e) => setLayananKT(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700"
                    />
                    1. Konseling &amp; Testing (KT)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layananPDP}
                      onChange={(e) => handleTogglePDP(e.target.checked)}
                      className="rounded border-slate-300 text-teal-700"
                    />
                    2. Perawatan, Dukungan, dan Pengobatan (PDP)
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan Rekap (Format 1–3)
              </label>
              <input
                type="text"
                value={ketFormat1}
                onChange={(e) => setKetFormat1(e.target.value)}
                placeholder="Kosongkan jika tidak ada"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Keterangan Rincian (Format 4)
              </label>
              <input
                type="text"
                value={ketFormat4}
                onChange={(e) => setKetFormat4(e.target.value)}
                placeholder="Contoh: Belum PDP"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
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
