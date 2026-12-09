import React, { useMemo } from 'react';
import { SimpleIkkConfig, SimpleIkkRecord } from '../types/simpleIkk';
import { formatAngkaDashboard } from '../utils/reportHelpers';
import { computeSimpleSummaryStats, formatSimpleCapaian } from '../utils/simpleIkkHelpers';

interface SimpleIkkSummaryViewProps {
  config: SimpleIkkConfig;
  records: SimpleIkkRecord[];
  tahun: number;
  kabupaten: string;
}

export const SimpleIkkSummaryView: React.FC<SimpleIkkSummaryViewProps> = ({
  config,
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeSimpleSummaryStats(records, config), [records, config]);

  const sortedKecamatan = useMemo(() => {
    const arr = [...stats.kecamatanGroups];
    if (config.lowerIsBetter) {
      return arr.sort((a, b) => {
        if (b.totalPembilang !== a.totalPembilang) return b.totalPembilang - a.totalPembilang;
        return b.totalPenyebut - a.totalPenyebut;
      });
    }
    return arr.sort((a, b) => b.totalPembilang - a.totalPembilang);
  }, [stats.kecamatanGroups, config.lowerIsBetter]);

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.kecamatanGroups.map((g) => g.totalPembilang)),
    [stats.kecamatanGroups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            {config.summaryCard1Title} ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalPembilang)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">{config.summaryCard2Title}</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalPenyebut)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Penyebut · {kabupaten}</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">{config.summaryCard3Title}</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatSimpleCapaian(stats.capaianPersen, config.capaianFormat)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatAngkaDashboard(stats.totalPembilang)} /{' '}
            {formatAngkaDashboard(stats.totalPenyebut)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">{config.summaryCard4Title}</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {stats.highlightCount} / {stats.jumlahFasyankes}
          </div>
          <div className="mt-1 text-xs text-slate-500">{config.summaryCard4Subtitle}</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{config.summaryTableTitle}</h3>
            <p className="text-xs text-slate-500">{config.summaryTableSubtitle}</p>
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
                <th className="px-4 py-2.5 w-52">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">{config.pembilangShortLabel}</th>
                <th className="px-4 py-2.5 text-right">{config.penyebutShortLabel}</th>
                <th className="px-4 py-2.5 text-right">{config.capaianShortLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedKecamatan.map((g) => {
                const barWidth = Math.round((g.totalPembilang / maxTotal) * 100);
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
                        <div
                          className={`h-full ${config.lowerIsBetter ? 'bg-amber-600' : 'bg-teal-700'}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalPembilang)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalPenyebut)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatSimpleCapaian(g.capaianPersen, config.capaianFormat)}%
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
