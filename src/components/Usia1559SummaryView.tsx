import React, { useMemo } from 'react';
import { Usia1559FacilityRecord } from '../types/usia1559';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { formatAngkaDashboard } from '../utils/reportHelpers';
import { computeUsia1559SummaryStats } from '../utils/usia1559Helpers';

interface Usia1559SummaryViewProps {
  records: Usia1559FacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const Usia1559SummaryView: React.FC<Usia1559SummaryViewProps> = ({
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computeUsia1559SummaryStats(records), [records]);

  const sortedKecamatan = useMemo(
    () => [...stats.kecamatanGroups].sort((a, b) => b.totalDilayani - a.totalDilayani),
    [stats.kecamatanGroups]
  );

  const maxTotal = useMemo(
    () => Math.max(1, ...stats.kecamatanGroups.map((g) => g.totalDilayani)),
    [stats.kecamatanGroups]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Usia 15-59 Thn Diskrining ({tahun})
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalDilayani)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.jumlahKecamatan} Kecamatan · {stats.jumlahFasyankes} Fasyankes
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">
            Jumlah Orang Usia 15-59 Tahun
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalSasaran)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Sasaran Penyebut · {kabupaten}</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian Skrining Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatCapaianAngka(stats.capaianPersen)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatAngkaDashboard(stats.totalDilayani)} / {formatAngkaDashboard(stats.totalSasaran)}{' '}
            jiwa
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Wilayah Kerja ≥ 100%</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {stats.subGroup100} / {stats.jumlahSubGroup}
          </div>
          <div className="mt-1 text-xs text-slate-500">Wilayah kerja puskesmas capai target</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Skrining Kesehatan Usia 15-59 Tahun per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah warga usia 15-59 tahun yang mendapatkan skrining kesehatan sesuai standar (termasuk kontribusi Klinik &amp; PMB).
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
                <th className="px-4 py-2.5 w-52">Proporsi Volume</th>
                <th className="px-4 py-2.5 text-right">Diskrining</th>
                <th className="px-4 py-2.5 text-right">Sasaran</th>
                <th className="px-4 py-2.5 text-right">Capaian (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedKecamatan.map((g) => {
                const barWidth = Math.round((g.totalDilayani / maxTotal) * 100);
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
                      {formatAngkaDashboard(g.totalDilayani)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num text-slate-700">
                      {formatAngkaDashboard(g.totalSasaran)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-emerald-700">
                      {formatCapaianAngka(g.capaianNumeric)}%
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
