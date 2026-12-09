import React, { useMemo } from 'react';
import { FacilityRecord } from '../types/report';
import { computeSummaryStats, formatAngkaDashboard, formatPersen } from '../utils/reportHelpers';

interface SummaryViewProps {
  records: FacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ records, tahun, kabupaten }) => {
  const stats = useMemo(() => computeSummaryStats(records), [records]);

  const sortedGroupsByVolume = useMemo(
    () => [...stats.groups].sort((a, b) => b.totalTerlayani - a.totalTerlayani),
    [stats.groups]
  );

  const maxKecTotal = useMemo(
    () => Math.max(1, ...stats.groups.map((g) => g.totalTerlayani)),
    [stats.groups]
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Strip (single elevation, clean 1px border, no nested card sandwiches) */}
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Sasaran Beresiko HIV ({tahun})</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalResiko)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Terlayani Sesuai Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatAngkaDashboard(stats.totalTerlayani)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Edukasi {formatAngkaDashboard(stats.totalEdukasi)} · Skrining {formatAngkaDashboard(stats.totalSkrining)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Proporsi Capaian IKK 1.b.14</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatPersen(stats.proporsiTotal)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{kabupaten}</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Kesiapan Layanan KT &amp; PDP</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {stats.fasyankesPDP} / {stats.jumlahFasyankes}
          </div>
          <div className="mt-1 text-xs text-amber-700">
            {stats.fasyankesBelumPDP} fasyankes tercatat Belum PDP
          </div>
        </div>
      </div>

      {/* Kecamatan Breakdown Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Capaian per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah orang dengan resiko terinfeksi HIV yang terlayani.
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
                <th className="px-4 py-2.5 text-right">Resiko HIV</th>
                <th className="px-4 py-2.5 text-right">Terlayani</th>
                <th className="px-4 py-2.5 text-right">Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedGroupsByVolume.map((g) => {
                const barWidth = Math.round((g.totalTerlayani / maxKecTotal) * 100);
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
                      {formatAngkaDashboard(g.totalResiko)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalTerlayani)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatPersen(g.proporsiPersen)}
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
