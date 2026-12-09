import React, { useMemo } from 'react';
import { TbcFacilityRecord, TbcPatientRecord } from '../types/tbc';
import { formatAngkaDashboard, formatPersen } from '../utils/reportHelpers';
import { computeTbcSummaryStats } from '../utils/tbcHelpers';

interface TbcSummaryViewProps {
  records: TbcFacilityRecord[];
  patients: TbcPatientRecord[];
  tahun: number;
  kabupaten: string;
}

export const TbcSummaryView: React.FC<TbcSummaryViewProps> = ({
  records,
  patients,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeTbcSummaryStats(records, patients), [records, patients]);

  const sortedSubGroups = useMemo(
    () => [...stats.subGroups].sort((a, b) => b.totalFasyankes - a.totalFasyankes),
    [stats.subGroups]
  );

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.subGroups.map((g) => g.totalFasyankes)),
    [stats.subGroups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Total Terduga TBC Diperiksa ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalFasyankes)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan/Wilayah · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Pemeriksaan Klinis</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalKlinis)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.totalFasyankes > 0
              ? formatPersen((stats.totalKlinis / stats.totalFasyankes) * 100)
              : '0,00%'}{' '}
            dari total terduga
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Pemeriksaan Penunjang</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatAngkaDashboard(stats.totalPenunjang)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.totalFasyankes > 0
              ? formatPersen((stats.totalPenunjang / stats.totalFasyankes) * 100)
              : '0,00%'}{' '}
            dari total terduga
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian vs Perkiraan</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatPersen(stats.capaianPersen)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Perkiraan {formatAngkaDashboard(stats.totalPerkiraan)} · {kabupaten}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Terduga Tuberkulosis per Kecamatan / Wilayah
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah orang terduga TBC yang dilakukan pemeriksaan klinis dan penunjang.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono-num">
            {stats.subGroups.length} Kelompok Wilayah
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5 w-14 text-center">No</th>
                <th className="px-4 py-2.5">Kecamatan / Wilayah</th>
                <th className="px-4 py-2.5 text-center">Jml Fasyankes</th>
                <th className="px-4 py-2.5 w-52">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">Klinis</th>
                <th className="px-4 py-2.5 text-right">Penunjang</th>
                <th className="px-4 py-2.5 text-right">Edukasi</th>
                <th className="px-4 py-2.5 text-right">Jumlah Terduga</th>
                <th className="px-4 py-2.5 text-right">Perkiraan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedSubGroups.map((g) => {
                const barWidth = Math.round((g.totalFasyankes / maxTotal) * 100);
                return (
                  <tr key={g.key} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-500">
                      {g.kecamatanNo}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {g.kecamatan}
                      {g.subGroupLabel && (
                        <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                          ({g.subGroupLabel})
                        </span>
                      )}
                    </td>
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
                      {formatAngkaDashboard(g.totalKlinis)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalPenunjang)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalEdukasi)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalFasyankes)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-emerald-700">
                      {formatAngkaDashboard(g.totalPerkiraan)}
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
