import React, { useMemo } from 'react';
import { ReportHeaderSettings } from '../types/report';
import { SimpleIkkConfig, SimpleIkkRecord } from '../types/simpleIkk';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import {
  computeSimpleCapaian,
  computeSimpleSummaryStats,
  formatSimpleCapaian,
} from '../utils/simpleIkkHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface SimpleIkkReportSheetProps {
  config: SimpleIkkConfig;
  records: SimpleIkkRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const SimpleIkkReportSheet: React.FC<SimpleIkkReportSheetProps> = ({
  config,
  records,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeSimpleSummaryStats(records, config), [records, config]);

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          <div>Format Data Pendukung</div>
          <div>{config.boxLine2}</div>
          <div>{config.ikkCode}</div>
        </div>
      </div>

      {/* KOP SURAT */}
      <div className="relative pb-2.5">
        <div className="flex items-center gap-4">
          <div className="shrink-0 pl-1">
            {header.customLogoDataUrl ? (
              <img
                src={header.customLogoDataUrl}
                alt="Logo Instansi"
                className="h-20 w-16 object-contain"
              />
            ) : (
              <SerangCrestSvg className="h-20 w-16" />
            )}
          </div>
          <div className="flex-1 text-center leading-tight text-black pr-8">
            <div className="text-[14px] font-bold tracking-wide uppercase">
              {header.pemerintahDaerah}
            </div>
            <div className="text-[19px] font-bold tracking-wide uppercase mt-0.5">
              {header.namaDinas}
            </div>
            <div className="text-[11px] mt-0.5">{header.alamatBaris1}</div>
            <div className="text-[11px]">{header.alamatBaris2}</div>
            <div className="text-[11px]">e-mail : {header.email}</div>
          </div>
        </div>
        <div className="mt-2.5 border-t-[2.5px] border-black" />
        <div className="mt-[2px] border-t border-black" />
      </div>

      {/* REPORT TITLE */}
      <div className="mt-3.5 mb-4 text-center text-[11.5px] font-bold leading-snug text-black uppercase px-2">
        {config.titleLines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        <div className="mt-0.5">
          {config.hasDiPrefix ? `DI ${header.kabupatenHeader}` : header.kabupatenHeader}
        </div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLE */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data {config.shortLabel} pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[34px]">No</th>
              <th className="w-[115px]">Kecamatan</th>
              <th className="w-[130px]">{config.col3Header}</th>
              <th className="w-[160px]">{config.col4Header}</th>
              <th className="w-[125px]">{config.col5Header}</th>
              <th className="w-[82px]">{config.col6Header}</th>
              <th className="w-[54px]">Ket</th>
            </tr>
            <tr className="text-center italic font-normal bg-white text-[9.5px]">
              <th>(1)</th>
              <th>(2)</th>
              <th>(3)</th>
              <th>(4)</th>
              <th>(5)</th>
              <th>(6)</th>
              <th>(7)</th>
            </tr>
          </thead>
          <tbody>
            {stats.kecamatanGroups.map((kg) =>
              kg.facilities.map((fac, idx) => {
                const isFirst = idx === 0;
                const span = kg.facilities.length;
                const capaian = computeSimpleCapaian(
                  fac.pembilang,
                  fac.penyebut,
                  fac.capaianOverride
                );

                return (
                  <tr key={fac.id}>
                    {isFirst && (
                      <td rowSpan={span} className="text-center align-middle">
                        {kg.kecamatanNo}
                      </td>
                    )}
                    {isFirst && (
                      <td rowSpan={span} className="align-middle">
                        {kg.kecamatan}
                      </td>
                    )}
                    <td className="align-middle">{fac.fasyankes}</td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.pembilang)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.penyebut)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatSimpleCapaian(capaian, config.capaianFormat)}
                    </td>
                    <td className="align-middle">{fac.ket || ''}</td>
                  </tr>
                );
              })
            )}
            <tr className="font-bold">
              <td colSpan={3} className="text-center">
                Jumlah
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPembilang)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPenyebut)}
              </td>
              <td className="text-center font-mono-num">
                {formatSimpleCapaian(stats.capaianPersen, config.capaianFormat)}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      )}

      {/* SIGNATURE BLOCK */}
      <div className="report-signature mt-8 flex justify-end pr-4 text-[11.5px] leading-snug text-black">
        <div className="w-[245px]">
          <div>
            {header.kotaSurat}, {header.tanggalSurat}
          </div>
          <div>{header.jabatanBaris1}</div>
          <div>{header.jabatanBaris2}</div>
          <div className="h-16" />
          <div className="font-bold">{header.namaPejabat}</div>
          <div>{header.pangkatGolongan}</div>
          <div>NIP. {header.nip}</div>
        </div>
      </div>
    </div>
  );
};
