import React, { useMemo } from 'react';
import { PendidikanDasarFacilityRecord } from '../types/pendidikanDasar';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { computePddSummaryStats } from '../utils/pendidikanDasarHelpers';
import { formatAngkaDashboard } from '../utils/reportHelpers';

interface PendidikanDasarSummaryViewProps {
  records: PendidikanDasarFacilityRecord[];
  tahun: number;
  kabupaten: string;
}

export const PendidikanDasarSummaryView: React.FC<PendidikanDasarSummaryViewProps> = ({
  records,
  tahun,
  kabupaten,
}) => {
  const stats = useMemo(() => computePddSummaryStats(records), [records]);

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
            Anak Usia Dikdas Dilayani ({tahun})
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
            Sasaran Anak Usia Pendidikan Dasar
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {formatAngkaDashboard(stats.totalSasaran)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Sekolah ({formatAngkaDashboard(stats.totalDiSekolah)}) · Panti/Posyandu (
            {formatAngkaDashboard(stats.totalDiPanti)})
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Capaian Pelayanan Standar</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700 font-mono-num">
            {formatCapaianAngka(stats.capaianPersen)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatAngkaDashboard(stats.totalDilayani)} / {formatAngkaDashboard(stats.totalSasaran)}{' '}
            sasaran ({kabupaten})
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Fasyankes Capai 100%</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono-num">
            {stats.fasyankes100} / {stats.jumlahFasyankes}
          </div>
          <div className="mt-1 text-xs text-slate-500">Puskesmas mencapai target penuh</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Distribusi Pelayanan Kesehatan Usia Pendidikan Dasar per Kecamatan
            </h3>
            <p className="text-xs text-slate-500">
              Urutan berdasarkan jumlah anak usia pendidikan dasar yang mendapatkan pelayanan kesehatan sesuai standar.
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
                <th className="px-4 py-2.5 text-right">Dilayani</th>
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
                      {g.facilities.length}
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
