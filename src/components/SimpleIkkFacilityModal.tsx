import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SimpleIkkConfig, SimpleIkkRecord } from '../types/simpleIkk';
import { computeSimpleCapaian, formatSimpleCapaian } from '../utils/simpleIkkHelpers';

interface SimpleIkkFacilityModalProps {
  config: SimpleIkkConfig;
  isOpen: boolean;
  editingRecord: SimpleIkkRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: SimpleIkkRecord) => void;
}

export const SimpleIkkFacilityModal: React.FC<SimpleIkkFacilityModalProps> = ({
  config,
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
  const [pembilang, setPembilang] = useState<number>(0);
  const [penyebut, setPenyebut] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setPembilang(editingRecord.pembilang);
      setPenyebut(editingRecord.penyebut);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setPembilang(0);
      setPenyebut(0);
      setKet('');
    }
    setError('');
  }, [isOpen, editingRecord, nextKecamatanNo]);

  if (!isOpen) return null;

  const previewCapaian = computeSimpleCapaian(Math.max(0, pembilang), Math.max(0, penyebut));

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
      setError(`Nama ${config.col3Header} wajib diisi.`);
      return;
    }

    const cleanPembilang = Math.max(0, Math.floor(pembilang || 0));
    const cleanPenyebut = Math.max(0, Math.floor(penyebut || 0));
    // Preserve capaianOverride only if numeric inputs didn't change
    const keepOverride =
      editingRecord &&
      editingRecord.pembilang === cleanPembilang &&
      editingRecord.penyebut === cleanPenyebut
        ? editingRecord.capaianOverride
        : undefined;

    onSave({
      id: editingRecord
        ? editingRecord.id
        : `${config.moduleId}-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      pembilang: cleanPembilang,
      penyebut: cleanPenyebut,
      ...(keepOverride !== undefined ? { capaianOverride: keepOverride } : {}),
      ket: ket.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingRecord ? `Edit Data ${config.shortLabel}` : `Tambah Data ${config.shortLabel}`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui laporan dan perhitungan capaian {config.ikkCode}.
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
                list={`${config.moduleId}-kecamatan-datalist`}
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id={`${config.moduleId}-kecamatan-datalist`}>
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {config.col3Header}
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

          <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
              Data Pembilang &amp; Penyebut ({config.ikkCode})
            </span>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  {config.pembilangShortLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={pembilang}
                  onChange={(e) => setPembilang(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  {config.penyebutShortLabel}
                </label>
                <input
                  type="number"
                  min={0}
                  value={penyebut}
                  onChange={(e) => setPenyebut(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  {config.capaianShortLabel}
                </label>
                <div className="flex h-[34px] items-center rounded border border-slate-200 bg-white px-2.5 text-sm font-mono-num font-semibold text-emerald-700">
                  {formatSimpleCapaian(previewCapaian, config.capaianFormat)}%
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
