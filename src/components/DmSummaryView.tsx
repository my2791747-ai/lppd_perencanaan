import React, { useMemo } from 'react';
import { DmFacilityRecord } from '../types/diabetes';
import { computeDmSummaryStats } from '../utils/dmHelpers';
import { formatAngkaDashboard, formatPersen } from '../utils/reportHelpers';

interface DmSummaryViewProps {
  records: DmFacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const DmSummaryView: React.FC<DmSummaryViewProps> = ({
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeDmSummaryStats(records), [records]);

  const sortedGroups = useMemo(
    () => [...stats.groups].sort((a, b) => b.totalFasyankes - a.totalFasyankes),
    [stats.groups]
  );

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.groups.map((g) => g.totalFasyankes)),
    [stats.groups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Penduduk Usia ≥ 15 Tahun ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalPenduduk15)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Estimasi Penderita DM</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalEstimasiDm)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Sasaran Penyebut IKK 1.b.8</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Terlayani Sesuai Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatAngkaDashboard(stats.totalFasyankes)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Klinis &amp; Penunjang · Non &amp; Farmakologi
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian IKK 1.b.11</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatPersen(stats.cakupanPersen)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{kabupaten}</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Penderita Diabetes Melitus Terlayani per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah penderita DM usia ≥ 15 tahun yang mendapatkan pelayanan standar.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono-num">
            Total {stats.groups.length} Kecamatan
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5 w-14 text-center">No</th>
                <th className="px-4 py-2.5">Kecamatan</th>
                <th className="px-4 py-2.5 text-center">Jml Fasyankes</th>
                <th className="px-4 py-2.5 w-56">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">Penduduk ≥15 Thn</th>
                <th className="px-4 py-2.5 text-right">Estimasi DM</th>
                <th className="px-4 py-2.5 text-right">Terlayani Standar</th>
                <th className="px-4 py-2.5 text-right">Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedGroups.map((g) => {
                const barWidth = Math.round((g.totalFasyankes / maxTotal) * 100);
                const pct =
                  g.totalEstimasiDm > 0
                    ? Math.min(100, (g.totalFasyankes / g.totalEstimasiDm) * 100)
                    : 0;
                return (
                  <tr key={`${g.kecamatanNo}-${g.kecamatan}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-500">
                      {g.kecamatanNo}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{g.kecamatan}</td>
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-600">
                      {g.facilities.length}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div
                          className="h-full bg-teal-700"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalPenduduk15)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalEstimasiDm)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalFasyankes)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatPersen(pct)}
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
