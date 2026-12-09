import React, { useMemo } from 'react';
import { OdgjFacilityRecord, OdgjPatientRecord } from '../types/odgj';
import { computeOdgjSummaryStats } from '../utils/odgjHelpers';
import { formatAngkaDashboard, formatPersen } from '../utils/reportHelpers';

interface OdgjSummaryViewProps {
  records: OdgjFacilityRecord[];
  patients: OdgjPatientRecord[];
  tahun: number;
  kabupaten: string;
}

export const OdgjSummaryView: React.FC<OdgjSummaryViewProps> = ({
  records,
  patients,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeOdgjSummaryStats(records, patients), [records, patients]);

  const sortedKecamatan = useMemo(
    () => [...stats.kecamatanGroups].sort((a, b) => b.totalFasyankes - a.totalFasyankes),
    [stats.kecamatanGroups]
  );

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.kecamatanGroups.map((g) => g.totalFasyankes)),
    [stats.kecamatanGroups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Total ODGJ Berat Terlayani ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalFasyankes)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Proyeksi ODGJ Berat</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalProyeksi)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Sasaran Penyebut · {kabupaten}</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian Standar (%)</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatPersen(stats.capaianPersen)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Pembilang {formatAngkaDashboard(stats.totalFasyankes)} / Penyebut{' '}
            {formatAngkaDashboard(stats.totalProyeksi)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Rincian Pasien Terdaftar</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.jumlahPasienRincian)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Lampiran Individu Format 3 IKK 1.b.12</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Pelayanan ODGJ Berat per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah penderita ODGJ Berat yang mendapatkan pelayanan sesuai standar.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono-num">
            {stats.kecamatanGroups.length} Kecamatan
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5 w-14 text-center">No</th>
                <th className="px-4 py-2.5">Kecamatan</th>
                <th className="px-4 py-2.5 text-center">Fasyankes</th>
                <th className="px-4 py-2.5 w-48">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">Pem. Jiwa</th>
                <th className="px-4 py-2.5 text-right">Tata Laksana</th>
                <th className="px-4 py-2.5 text-right">Edukasi</th>
                <th className="px-4 py-2.5 text-right">Berkelanjutan</th>
                <th className="px-4 py-2.5 text-right">Terlayani</th>
                <th className="px-4 py-2.5 text-right">Proyeksi</th>
                <th className="px-4 py-2.5 text-right">Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedKecamatan.map((g) => {
                const barWidth = Math.round((g.totalFasyankes / maxTotal) * 100);
                const capaian = g.totalProyeksi > 0 ? (g.totalFasyankes / g.totalProyeksi) * 100 : 0;
                return (
                  <tr key={g.kecamatanNo} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-500">
                      {g.kecamatanNo}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{g.kecamatan}</td>
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-600">
                      {g.facilities.length}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div className="h-full bg-teal-700" style={{ width: `${barWidth}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalPemeriksaanJiwa)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalTataLaksana)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalEdukasi)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalPelayananBerkelanjutan)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalFasyankes)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalProyeksi)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatPersen(capaian)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
