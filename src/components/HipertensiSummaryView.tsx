import React, { useMemo } from 'react';
import { HipertensiFacilityRecord } from '../types/hipertensi';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { computeHipertensiSummaryStats } from '../utils/hipertensiHelpers';
import { formatAngkaDashboard } from '../utils/reportHelpers';

interface HipertensiSummaryViewProps {
  records: HipertensiFacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const HipertensiSummaryView: React.FC<HipertensiSummaryViewProps> = ({
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeHipertensiSummaryStats(records), [records]);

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
            Penderita Hipertensi Dilayani ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalFasyankes)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Estimasi Penderita Hipertensi
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalEstimasiHt)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Dari {formatAngkaDashboard(stats.totalPenduduk15)} penduduk ≥ 15 tahun
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Cakupan Pelayanan Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatCapaianAngka(stats.cakupanPersen)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatAngkaDashboard(stats.totalFasyankes)} /{' '}
            {formatAngkaDashboard(stats.totalEstimasiHt)} estimasi ({kabupaten})
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">4 Pilar Pelayanan Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalTekananDarah)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Tekanan Darah, Edukasi, Farmakologi &amp; Konseling
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Pelayanan Kesehatan Hipertensi per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah penderita hipertensi usia ≥ 15 tahun yang mendapatkan pelayanan kesehatan sesuai standar.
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
                <th className="px-4 py-2.5 text-right">Dilayani</th>
                <th className="px-4 py-2.5 text-right">Estimasi Hipertensi</th>
                <th className="px-4 py-2.5 text-right">Capaian (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedKecamatan.map((g) => {
                const barWidth = Math.round((g.totalFasyankes / maxTotal) * 100);
                const cap =
                  g.totalEstimasiHt > 0 ? (g.totalFasyankes / g.totalEstimasiHt) * 100 : 0;
                return (
                  <tr key={g.kecamatanNo} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-500">
                      {g.kecamatanNo}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{g.kecamatan}</td>
                    <td className="px-4 py-2.5 text-center font-mono-num text-slate-600">
                      {g.totalRows}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                        <div className="h-full bg-teal-700" style={{ width: `${barWidth}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatAngkaDashboard(g.totalFasyankes)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalEstimasiHt)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatCapaianAngka(cap)}%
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
