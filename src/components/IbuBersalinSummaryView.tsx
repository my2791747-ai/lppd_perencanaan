import React, { useMemo } from 'react';
import { IbuBersalinFacilityRecord } from '../types/ibuBersalin';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { computeIbuBersalinSummaryStats } from '../utils/ibuBersalinHelpers';
import { formatAngkaDashboard } from '../utils/reportHelpers';

interface IbuBersalinSummaryViewProps {
  records: IbuBersalinFacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const IbuBersalinSummaryView: React.FC<IbuBersalinSummaryViewProps> = ({
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeIbuBersalinSummaryStats(records), [records]);

  const sortedKecamatan = useMemo(
    () => [...stats.kecamatanGroups].sort((a, b) => b.totalPelayanan - a.totalPelayanan),
    [stats.kecamatanGroups]
  );

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.kecamatanGroups.map((g) => g.totalPelayanan)),
    [stats.kecamatanGroups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Ibu Bersalin Dilayani ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalPelayanan)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Sasaran Ibu Bersalin</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalSasaran)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Penyebut Sasaran · {kabupaten}</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian Persalinan Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatCapaianAngka(stats.capaianPersen)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.fasyankesCapai100} / {stats.jumlahFasyankes} fasyankes ≥ 100%
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Normal vs Komplikasi</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalNormal)} / {formatAngkaDashboard(stats.totalKomplikasi)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Persalinan Normal · Persalinan Komplikasi
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Pelayanan Persalinan Ibu Bersalin per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah ibu bersalin yang mendapatkan pelayanan persalinan sesuai standar.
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
                <th className="px-4 py-2.5 w-44">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">Normal</th>
                <th className="px-4 py-2.5 text-right">Komplikasi</th>
                <th className="px-4 py-2.5 text-right">Dilayani</th>
                <th className="px-4 py-2.5 text-right">Sasaran</th>
                <th className="px-4 py-2.5 text-right">Capaian (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedKecamatan.map((g) => {
                const barWidth = Math.round((g.totalPelayanan / maxTotal) * 100);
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
                      {formatAngkaDashboard(g.totalNormal)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalKomplikasi)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalPelayanan)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalSasaran)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatCapaianAngka(g.capaianPersen)}%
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
