import React, { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { DmFacilityRecord } from '../types/diabetes';
import { computeDmSummaryStats } from '../utils/dmHelpers';
import { formatAngkaDashboard, formatPersen } from '../utils/reportHelpers';
import { DmFacilityModal } from './DmFacilityModal';

interface DmDataManagerViewProps {
  records: DmFacilityRecord[];
  tahun: number;
  onAddOrUpdate: (record: DmFacilityRecord) => void;
  onDelete: (id: string) => void;
  onImportJson: (records: DmFacilityRecord[]) => void;
  onExportJson: () => void;
}

export const DmDataManagerView: React.FC<DmDataManagerViewProps> = ({
  records,
  tahun,
  onAddOrUpdate,
  onDelete,
  onImportJson,
  onExportJson,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DmFacilityRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [importError, setImportError] = useState('');

  const stats = useMemo(() => computeDmSummaryStats(records), [records]);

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

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...records]
      .sort((a, b) => {
        if (a.kecamatanNo !== b.kecamatanNo) return a.kecamatanNo - b.kecamatanNo;
        return a.fasyankes.localeCompare(b.fasyankes, 'id');
      })
      .filter((r) => {
        if (!q) return true;
        return (
          r.kecamatan.toLowerCase().includes(q) ||
          r.fasyankes.toLowerCase().includes(q) ||
          (r.ket || '').toLowerCase().includes(q)
        );
      });
  }, [records, search]);

  const handleOpenAdd = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (record: DmFacilityRecord) => {
    setEditingRecord(record);
    setModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed?.records;
        if (!Array.isArray(list)) {
          setImportError('Format JSON tidak valid: harus berisi daftar fasyankes DM.');
          return;
        }
        onImportJson(list);
      } catch {
        setImportError('Gagal membaca berkas JSON. Pastikan format berkas benar.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kecamatan atau puskesmas/klinik..."
              className="w-full rounded border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="text-xs text-slate-500 font-mono-num">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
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
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Fasyankes
          </button>
        </div>
      </div>

      {importError && (
        <div className="rounded border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
          {importError}
        </div>
      )}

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
                <th className="px-3 py-2.5 text-right">Non Farm.</th>
                <th className="px-3 py-2.5 text-right">Farmakologi</th>
                <th className="px-3 py-2.5 text-right">Jml Terlayani</th>
                <th className="px-3 py-2.5 text-right">Penduduk ≥15 Thn</th>
                <th className="px-3 py-2.5 text-right">Estimasi DM</th>
                <th className="px-3 py-2.5 text-right w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-sm text-slate-500">
                    {records.length === 0 ? (
                      <div className="space-y-3">
                        <p>Belum ada data Diabetes Melitus untuk Tahun {tahun}.</p>
                        <button
                          type="button"
                          onClick={handleOpenAdd}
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
                filteredRecords.map((rec) => {
                  const pct =
                    rec.estimasiDm > 0
                      ? Math.min(100, (rec.jumlahFasyankes / rec.estimasiDm) * 100)
                      : 0;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 text-center font-mono-num text-slate-500">
                        {rec.kecamatanNo}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-800">{rec.kecamatan}</td>
                      <td className="px-3 py-2.5 text-slate-800">{rec.fasyankes}</td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.pemeriksaanKlinis)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.pemeriksaanPenunjang)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.terapiNonFarmakologi)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.terapiFarmakologi)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                        {formatAngkaDashboard(rec.jumlahFasyankes)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {rec.pendudukUsia15 > 0 ? formatAngkaDashboard(rec.pendudukUsia15) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700">
                        {formatAngkaDashboard(rec.estimasiDm)}{' '}
                        <span className="text-[11px] text-slate-400">({formatPersen(pct)})</span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {confirmDeleteId === rec.id ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(rec.id);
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
                              onClick={() => handleOpenEdit(rec)}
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
                  );
                })
              )}
            </tbody>
            {filteredRecords.length > 0 && (
              <tfoot className="border-t border-slate-300 bg-slate-50 font-semibold text-slate-900">
                <tr>
                  <td colSpan={3} className="px-3 py-2.5 text-right">
                    Total ({filteredRecords.length} Fasyankes ditampilkan)
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.pemeriksaanKlinis, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.pemeriksaanPenunjang, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.terapiNonFarmakologi, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.terapiFarmakologi, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.jumlahFasyankes, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.pendudukUsia15, 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatAngkaDashboard(filteredRecords.reduce((s, r) => s + r.estimasiDm, 0))}
                  </td>
                  <td className="px-3 py-2.5" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      <DmFacilityModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        existingKecamatanList={existingKecamatanList}
        nextKecamatanNo={nextKecamatanNo}
        onClose={() => setModalOpen(false)}
        onSave={onAddOrUpdate}
      />
    </div>
  );
};
