import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { OdgjFacilityRecord } from '../types/odgj';

interface OdgjFacilityModalProps {
  isOpen: boolean;
  editingRecord: OdgjFacilityRecord | null;
  existingKecamatanList: { no: number; name: string }[];
  nextKecamatanNo: number;
  onClose: () => void;
  onSave: (record: OdgjFacilityRecord) => void;
}

export const OdgjFacilityModal: React.FC<OdgjFacilityModalProps> = ({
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
  const [syncAllServices, setSyncAllServices] = useState<boolean>(true);
  const [pemeriksaanKesehatanJiwa, setPemeriksaanKesehatanJiwa] = useState<number>(0);
  const [tataLaksana, setTataLaksana] = useState<number>(0);
  const [edukasi, setEdukasi] = useState<number>(0);
  const [pelayananBerkelanjutan, setPelayananBerkelanjutan] = useState<number>(0);
  const [jumlahFasyankes, setJumlahFasyankes] = useState<number>(0);
  const [proyeksi, setProyeksi] = useState<number>(0);
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingRecord) {
      setKecamatanNo(editingRecord.kecamatanNo);
      setKecamatan(editingRecord.kecamatan);
      setFasyankes(editingRecord.fasyankes);
      setPemeriksaanKesehatanJiwa(editingRecord.pemeriksaanKesehatanJiwa);
      setTataLaksana(editingRecord.tataLaksana);
      setEdukasi(editingRecord.edukasi);
      setPelayananBerkelanjutan(editingRecord.pelayananBerkelanjutan);
      setJumlahFasyankes(editingRecord.jumlahFasyankes);
      const isUniform =
        editingRecord.pemeriksaanKesehatanJiwa === editingRecord.jumlahFasyankes &&
        editingRecord.tataLaksana === editingRecord.jumlahFasyankes &&
        editingRecord.edukasi === editingRecord.jumlahFasyankes &&
        editingRecord.pelayananBerkelanjutan === editingRecord.jumlahFasyankes;
      setSyncAllServices(isUniform);
      setProyeksi(editingRecord.proyeksi);
      setKet(editingRecord.ket || '');
    } else {
      setKecamatanNo(nextKecamatanNo);
      setKecamatan('');
      setFasyankes('');
      setSyncAllServices(true);
      setPemeriksaanKesehatanJiwa(0);
      setTataLaksana(0);
      setEdukasi(0);
      setPelayananBerkelanjutan(0);
      setJumlahFasyankes(0);
      setProyeksi(0);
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

  const handleUniformChange = (val: number) => {
    const clean = Math.max(0, Math.floor(val || 0));
    setPemeriksaanKesehatanJiwa(clean);
    setTataLaksana(clean);
    setEdukasi(clean);
    setPelayananBerkelanjutan(clean);
    setJumlahFasyankes(clean);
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

    const record: OdgjFacilityRecord = {
      id: editingRecord
        ? editingRecord.id
        : `odgj-fac-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kecamatanNo: Math.max(1, Math.floor(kecamatanNo || 1)),
      kecamatan: kecamatan.trim(),
      fasyankes: fasyankes.trim(),
      pemeriksaanKesehatanJiwa: Math.max(0, Math.floor(pemeriksaanKesehatanJiwa || 0)),
      tataLaksana: Math.max(0, Math.floor(tataLaksana || 0)),
      edukasi: Math.max(0, Math.floor(edukasi || 0)),
      pelayananBerkelanjutan: Math.max(0, Math.floor(pelayananBerkelanjutan || 0)),
      jumlahFasyankes: Math.max(0, Math.floor(jumlahFasyankes || 0)),
      proyeksi: Math.max(0, Math.floor(proyeksi || 0)),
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
                ? 'Edit Data Fasyankes ODGJ Berat'
                : 'Tambah Data Fasyankes ODGJ Berat Baru'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Perubahan langsung memperbarui laporan Format 1 (Pembilang) dan Format 2 (Proyeksi / Penyebut) IKK 1.b.12.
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
                list="odgj-kecamatan-datalist"
                value={kecamatan}
                onChange={(e) => handleKecamatanSelect(e.target.value)}
                placeholder="Contoh: Kragilan"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <datalist id="odgj-kecamatan-datalist">
                {existingKecamatanList.map((k) => (
                  <option key={`${k.no}-${k.name}`} value={k.name} />
                ))}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Fasyankes</label>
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Pelayanan Kesehatan Sesuai Standar (Format 1)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncAllServices}
                  onChange={(e) => setSyncAllServices(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                Samakan seluruh 4 komponen pelayanan standar
              </label>
            </div>

            {syncAllServices ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    Jumlah ODGJ Berat Terlayani (Kolom 4–8)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={jumlahFasyankes}
                    onChange={(e) => handleUniformChange(Number(e.target.value))}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-semibold focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="flex items-end pb-1 text-[11px] text-slate-500">
                  Nilai Pemeriksaan Jiwa, Tata Laksana, Edukasi, Pelayanan Berkelanjutan, dan Jumlah (Fasyankes) diset sama.
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    Pemeriksaan Jiwa
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pemeriksaanKesehatanJiwa}
                    onChange={(e) =>
                      setPemeriksaanKesehatanJiwa(Math.max(0, Number(e.target.value)))
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Tata Laksana</label>
                  <input
                    type="number"
                    min={0}
                    value={tataLaksana}
                    onChange={(e) => setTataLaksana(Math.max(0, Number(e.target.value)))}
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
                  <label className="block text-[11px] text-slate-600 mb-1">
                    Pel. Berkelanjutan
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={pelayananBerkelanjutan}
                    onChange={(e) =>
                      setPelayananBerkelanjutan(Math.max(0, Number(e.target.value)))
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">
                    Jml (Fasyankes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={jumlahFasyankes}
                    onChange={(e) => setJumlahFasyankes(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono-num font-semibold focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jumlah Proyeksi ODGJ Berat (Format 2)
              </label>
              <input
                type="number"
                min={0}
                value={proyeksi}
                onChange={(e) => setProyeksi(Math.max(0, Number(e.target.value)))}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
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
