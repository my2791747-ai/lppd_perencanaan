import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { TbcFacilityRecord, TbcPatientRecord } from '../types/tbc';
import { formatAngkaDashboard } from '../utils/reportHelpers';
import { computeTbcSummaryStats } from '../utils/tbcHelpers';
import { TbcFacilityModal } from './TbcFacilityModal';
import { TbcPatientModal } from './TbcPatientModal';

interface TbcDataManagerViewProps {
  records: TbcFacilityRecord[];
  patients: TbcPatientRecord[];
  tahun: number;
  onAddOrUpdateFacility: (record: TbcFacilityRecord) => void;
  onDeleteFacility: (id: string) => void;
  onAddOrUpdatePatient: (patient: TbcPatientRecord) => void;
  onDeletePatient: (id: string) => void;
  onImportJson: (payload: { records?: TbcFacilityRecord[]; patients?: TbcPatientRecord[] }) => void;
  onExportJson: () => void;
}

export const TbcDataManagerView: React.FC<TbcDataManagerViewProps> = ({
  records,
  patients,
  tahun,
  onAddOrUpdateFacility,
  onDeleteFacility,
  onAddOrUpdatePatient,
  onDeletePatient,
  onImportJson,
  onExportJson,
}) => {
  const [subTab, setSubTab] = useState<'fasyankes' | 'pasien'>('fasyankes');
  const [search, setSearch] = useState('');
  const [facilityModalOpen, setFacilityModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<TbcFacilityRecord | null>(null);
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<TbcPatientRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState('');

  const stats = useMemo(() => computeTbcSummaryStats(records, patients), [records, patients]);

  const existingKecamatanList = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of records) {
      if (!map.has(r.kecamatan)) {
        map.set(r.kecamatan, r.kecamatanNo);
      }
    }
    return Array.from(map.entries())
      .map(([name, no]) => ({ name, no }))
      .sort((a, b) => a.no - b.no);
  }, [records]);

  const nextKecamatanNo = useMemo(() => {
    if (records.length === 0) return 1;
    return Math.max(...records.map((r) => r.kecamatanNo)) + 1;
  }, [records]);

  const nextPatientNomor = useMemo(() => {
    if (patients.length === 0) return 1;
    return Math.max(...patients.map((p) => p.nomor)) + 1;
  }, [patients]);

  const filteredFacilities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => {
        if (a.kecamatanNo !== b.kecamatanNo) return a.kecamatanNo - b.kecamatanNo;
        return 0;
      })
      .filter((r) => {
        if (!q) return true;
        return (
          r.kecamatan.toLowerCase().includes(q) ||
          r.fasyankes.toLowerCase().includes(q) ||
          (r.subGroup || '').toLowerCase().includes(q) ||
          (r.ket || '').toLowerCase().includes(q)
        );
      });
  }, [records, search]);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...patients]
      .sort((a, b) => a.nomor - b.nomor)
      .filter((p) => {
        if (!q) return true;
        return (
          String(p.nomor).includes(q) ||
          p.nama.toLowerCase().includes(q) ||
          p.fasyankes.toLowerCase().includes(q) ||
          p.kecamatan.toLowerCase().includes(q)
        );
      });
  }, [patients, search]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportJson({ records: parsed });
          return;
        }
        if (parsed && (Array.isArray(parsed.records) || Array.isArray(parsed.patients))) {
          onImportJson({
            records: Array.isArray(parsed.records) ? parsed.records : undefined,
            patients: Array.isArray(parsed.patients) ? parsed.patients : undefined,
          });
          return;
        }
        setImportError('Format JSON tidak valid: harus berisi daftar fasyankes atau pasien TBC.');
      } catch {
        setImportError('Gagal membaca berkas JSON. Pastikan format berkas benar.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSubTab('fasyankes');
                setSearch('');
                setConfirmDeleteId(null);
              }}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'fasyankes'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Data Fasyankes (Format 1 &amp; 2) · {records.length}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('pasien');
                setSearch('');
                setConfirmDeleteId(null);
              }}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'pasien'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Rincian Pasien Terduga (Format 3) · {patients.length}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Backup JSON
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              Impor JSON
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>
            {subTab === 'fasyankes' ? (
              <button
                type="button"
                onClick={() => {
                  setEditingFacility(null);
                  setFacilityModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Fasyankes
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingPatient(null);
                  setPatientModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Pasien
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                subTab === 'fasyankes'
                  ? 'Cari kecamatan atau puskesmas/klinik/RS...'
                  : 'Cari nomor, nama pasien, RS/puskesmas, kecamatan...'
              }
              className="w-full rounded border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="text-xs text-slate-500 font-mono-num">
            {stats.jumlahKecamatan} Kecamatan/Wilayah · {stats.jumlahFasyankes} Fasyankes · Total{' '}
            {formatAngkaDashboard(stats.totalFasyankes)} Terduga TBC
          </div>
        </div>
      </div>

      {importError && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
          {importError}
        </div>
      )}

      {subTab === 'fasyankes' ? (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-3 py-2.5 w-14 text-center">No</th>
                  <th className="px-3 py-2.5">Kecamatan</th>
                  <th className="px-3 py-2.5">Fasyankes</th>
                  <th className="px-3 py-2.5 text-right">Klinis</th>
                  <th className="px-3 py-2.5 text-right">Penunjang</th>
                  <th className="px-3 py-2.5 text-right">Edukasi</th>
                  <th className="px-3 py-2.5 text-right">Jml Fasyankes</th>
                  <th className="px-3 py-2.5 text-right">Perkiraan</th>
                  <th className="px-3 py-2.5 text-right w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFacilities.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-sm text-slate-500">
                      {records.length === 0 ? (
                        <div className="space-y-3">
                          <p>Belum ada data fasyankes TBC untuk Tahun {tahun}.</p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFacility(null);
                              setFacilityModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Tambah Data Pertama
                          </button>
                        </div>
                      ) : (
                        'Tidak ada data yang sesuai dengan kata kunci pencarian.'
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredFacilities.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 text-center font-mono-num text-slate-500">
                        {rec.kecamatanNo}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">
                        <div>{rec.kecamatan}</div>
                        {rec.subGroup && (
                          <div className="text-[10.5px] font-normal text-slate-500">
                            {rec.subGroup}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-800">{rec.fasyankes}</td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.pemeriksaanKlinis)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.pemeriksaanPenunjang)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.edukasi)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                        {formatAngkaDashboard(rec.jumlahFasyankes)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.perkiraanTerduga)}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {confirmDeleteId === rec.id ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteFacility(rec.id);
                                setConfirmDeleteId(null);
                              }}
                              className="font-semibold text-red-600 hover:underline"
                            >
                              Hapus
                            </button>
                            <span className="text-slate-300">|</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-slate-500 hover:underline"
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFacility(rec);
                                setFacilityModalOpen(true);
                              }}
                              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(rec.id)}
                              className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {filteredFacilities.length > 0 && (
                <tfoot className="border-t border-slate-300 bg-slate-50 font-semibold text-slate-900">
                  <tr>
                    <td colSpan={3} className="px-3 py-2.5 text-right">
                      Total ({filteredFacilities.length} Fasyankes ditampilkan)
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      {formatAngkaDashboard(
                        filteredFacilities.reduce((s, r) => s + r.pemeriksaanKlinis, 0)
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      {formatAngkaDashboard(
                        filteredFacilities.reduce((s, r) => s + r.pemeriksaanPenunjang, 0)
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      {formatAngkaDashboard(filteredFacilities.reduce((s, r) => s + r.edukasi, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      {formatAngkaDashboard(
                        filteredFacilities.reduce((s, r) => s + r.jumlahFasyankes, 0)
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      {formatAngkaDashboard(
                        filteredFacilities.reduce((s, r) => s + r.perkiraanTerduga, 0)
                      )}
                    </td>
                    <td className="px-3 py-2.5" />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-3 py-2.5 w-20 text-center">No</th>
                  <th className="px-3 py-2.5">Nama</th>
                  <th className="px-3 py-2.5">Rumah Sakit / Puskesmas</th>
                  <th className="px-3 py-2.5">Kecamatan</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Jenis Pelayanan</th>
                  <th className="px-3 py-2.5 text-right w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                      {patients.length === 0
                        ? `Belum ada rincian pasien terduga TBC untuk Tahun ${tahun}.`
                        : 'Tidak ada data pasien yang sesuai dengan kata kunci pencarian.'}
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((pt) => (
                    <tr key={pt.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 text-center font-mono-num text-slate-500">
                        {pt.nomor}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">{pt.nama}</td>
                      <td className="px-3 py-2.5 text-slate-700">{pt.fasyankes}</td>
                      <td className="px-3 py-2.5 text-slate-700">{pt.kecamatan}</td>
                      <td className="px-3 py-2.5 text-slate-700">{pt.statusTerlayani}</td>
                      <td className="px-3 py-2.5 text-slate-700">{pt.jenisPelayanan}</td>
                      <td className="px-3 py-2.5 text-right">
                        {confirmDeleteId === pt.id ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePatient(pt.id);
                                setConfirmDeleteId(null);
                              }}
                              className="font-semibold text-red-600 hover:underline"
                            >
                              Hapus
                            </button>
                            <span className="text-slate-300">|</span>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-slate-500 hover:underline"
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPatient(pt);
                                setPatientModalOpen(true);
                              }}
                              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-teal-700"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(pt.id)}
                              className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <TbcFacilityModal
        isOpen={facilityModalOpen}
        editingRecord={editingFacility}
        existingKecamatanList={existingKecamatanList}
        nextKecamatanNo={nextKecamatanNo}
        onClose={() => setFacilityModalOpen(false)}
        onSave={onAddOrUpdateFacility}
      />

      <TbcPatientModal
        isOpen={patientModalOpen}
        editingPatient={editingPatient}
        nextNomor={nextPatientNomor}
        onClose={() => setPatientModalOpen(false)}
        onSave={onAddOrUpdatePatient}
      />
    </div>
  );
};
