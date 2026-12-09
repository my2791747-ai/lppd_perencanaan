import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TbcPatientRecord } from '../types/tbc';

interface TbcPatientModalProps {
  isOpen: boolean;
  editingPatient: TbcPatientRecord | null;
  nextNomor: number;
  onClose: () => void;
  onSave: (patient: TbcPatientRecord) => void;
}

export const TbcPatientModal: React.FC<TbcPatientModalProps> = ({
  isOpen,
  editingPatient,
  nextNomor,
  onClose,
  onSave,
}) => {
  const [nomor, setNomor] = useState<number>(nextNomor);
  const [nama, setNama] = useState<string>('');
  const [fasyankes, setFasyankes] = useState<string>('');
  const [kecamatan, setKecamatan] = useState<string>('');
  const [statusTerlayani, setStatusTerlayani] = useState<string>('Sudah terlayani');
  const [jenisPelayanan, setJenisPelayanan] = useState<string>('Klinis/Penunjang');
  const [ket, setKet] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingPatient) {
      setNomor(editingPatient.nomor);
      setNama(editingPatient.nama);
      setFasyankes(editingPatient.fasyankes);
      setKecamatan(editingPatient.kecamatan);
      setStatusTerlayani(editingPatient.statusTerlayani);
      setJenisPelayanan(editingPatient.jenisPelayanan);
      setKet(editingPatient.ket || '');
    } else {
      setNomor(nextNomor);
      setNama('');
      setFasyankes('');
      setKecamatan('');
      setStatusTerlayani('Sudah terlayani');
      setJenisPelayanan('Klinis/Penunjang');
      setKet('');
    }
    setError('');
  }, [isOpen, editingPatient, nextNomor]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setError('Nama pasien terduga TBC wajib diisi.');
      return;
    }
    if (!fasyankes.trim()) {
      setError('Nama Rumah Sakit / Puskesmas wajib diisi.');
      return;
    }
    if (!kecamatan.trim()) {
      setError('Nama Kecamatan wajib diisi.');
      return;
    }

    onSave({
      id: editingPatient
        ? editingPatient.id
        : `tbc-pt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nomor: Math.max(1, Math.floor(nomor || 1)),
      nama: nama.trim(),
      fasyankes: fasyankes.trim(),
      kecamatan: kecamatan.trim(),
      statusTerlayani: statusTerlayani.trim() || 'Sudah terlayani',
      jenisPelayanan: jenisPelayanan.trim() || 'Klinis/Penunjang',
      ket: ket.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingPatient ? 'Edit Rincian Pasien Terduga TBC' : 'Tambah Rincian Pasien Terduga TBC'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ditampilkan pada Format 3 (Rincian Terduga Tuberkulosis IKK 1.b.13).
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1">No. Urut</label>
              <input
                type="number"
                min={1}
                value={nomor}
                onChange={(e) => setNomor(Number(e.target.value))}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-mono-num focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Pasien</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap pasien"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rumah Sakit / Puskesmas
              </label>
              <input
                type="text"
                value={fasyankes}
                onChange={(e) => setFasyankes(e.target.value)}
                placeholder="Contoh: Puskesmas Anyar"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kecamatan</label>
              <input
                type="text"
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                placeholder="Contoh: Anyar"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Sudah terlayani / Belum
              </label>
              <select
                value={statusTerlayani}
                onChange={(e) => setStatusTerlayani(e.target.value)}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="Sudah terlayani">Sudah terlayani</option>
                <option value="Belum terlayani">Belum terlayani</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jenis Pelayanan
              </label>
              <input
                type="text"
                value={jenisPelayanan}
                onChange={(e) => setJenisPelayanan(e.target.value)}
                placeholder="Contoh: Klinis/Penunjang"
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
              />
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
              {editingPatient ? 'Simpan Perubahan' : 'Tambahkan Pasien'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
