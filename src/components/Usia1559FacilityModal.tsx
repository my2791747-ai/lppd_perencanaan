import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Usia1559FacilityRecord } from '../types/usia1559';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { computeUsia1559Capaian } from '../utils/usia1559Helpers';

interface Usia1559FacilityModalProps {
  isOpen: boolean;
  editingRecord: Usia1559FacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: Usia1559FacilityRecord) => void;
}

export const Usia1559FacilityModal: React.FC<Usia1559FacilityModalProps> = ({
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
  const [jumlahFasyankes, setJumlahFasyankes] = useState<number>(0);
  const [sasaranUsia1559, setSasaranUsia1559] = useState<number>(0);
  const [capaianDisplay, setCapaianDisplay] = useState<string>('');
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setSubGroup(editingRecord.subGroup);
      setFasyankes(editingRecord.fasyankes);
      setJumlahFasyankes(editingRecord.jumlahFasyankes);
      setSasaranUsia1559(editingRecord.sasaranUsia1559);
      setCapaianDisplay(editingRecord.capaianDisplay || '');
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setSubGroup('');
      setFasyankes('');
      setJumlahFasyankes(0);
      setSasaranUsia1559(0);
      setCapaianDisplay('');
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const autoCapaian = formatCapaianAngka(
    computeUsia1559Capaian(Math.max(0, jumlahFasyankes), Math.max(0, sasaranUsia1559))
  ).replace(',', '.');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Rumah Sakit / Puskesmas / Klinik wajib diisi.');
      return;
    }

    onSave({
      id: editingRecord
        ? editingRecord.id
        : `u1559-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      subGroup: (subGroup.trim() || kecamatan.trim()),
      fasyankes: fasyankes.trim(),
      jumlahFasyankes: Math.max(0, Math.floor(jumlahFasyankes || 0)),
      sasaranUsia1559: Math.max(0, Math.floor(sasaranUsia1559 || 0)),
      ...(capaianDisplay.trim() ? { capaianDisplay: capaianDisplay.trim() } : {}),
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
                ? 'Edit Data Pelayanan Usia 15-59 Tahun'
                : 'Tambah Fasyankes Usia 15-59 Tahun'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fasyankes dalam sub-kelompok wilayah kerja yang sama akan otomatis digabungkan pada kolom (5)-(7).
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
                list="u1559-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="u1559-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sub-Kelompok Wilayah (Merge Kolom 5-7)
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
              Rumah Sakit / Puskesmas / Klinik
            </label>
            <input
              type="text"
              value={fasyankes}
              onChange={(e) => setFasyankes(e.target.value)}
              placeholder="Contoh: Puskesmas Cikande atau Klinik Bertha Medika"
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Data Skrining &amp; Sasaran Usia 15-59 Tahun
            </span>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Jumlah Dilayani (Fasyankes)
                </label>
                <input
                  type="number"
                  min={0}
                  value={jumlahFasyankes}
                  onChange={(e) => setJumlahFasyankes(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Jumlah Sasaran (0 utk klinik tambahan)
                </label>
                <input
                  type="number"
                  min={0}
                  value={sasaranUsia1559}
                  onChange={(e) => setSasaranUsia1559(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Capaian (%) Opsional Override
                </label>
                <input
                  type="text"
                  value={capaianDisplay}
                  onChange={(e) => setCapaianDisplay(e.target.value)}
                  placeholder={`Otomatis (${sasaranUsia1559 > 0 ? autoCapaian : 'sub-group'})`}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Untuk klinik/PMB tambahan di dalam satu kecamatan, isi Sasaran dengan 0 agar sasaran kecamatan tidak terhitung ganda.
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
