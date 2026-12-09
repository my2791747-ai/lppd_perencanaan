import React, { useMemo } from 'react';
import { BalitaFacilityRecord, BalitaFormatId } from '../types/balita';
import { ReportHeaderSettings } from '../types/report';
import {
  computeBalitaCapaian,
  computeBalitaSummaryStats,
  getBalitaDilayaniTotal,
  getBalitaSasaranTotal,
} from '../utils/balitaHelpers';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface BalitaReportSheetProps {
  format: BalitaFormatId;
  records: BalitaFacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const BalitaReportSheet: React.FC<BalitaReportSheetProps> = ({
  format,
  records,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeBalitaSummaryStats(records), [records]);
  const isRekap = format === 'balita_rekap';

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          <div>{isRekap ? 'Format Data Pendukung' : 'Format Rincian Data'}</div>
          <div>Pembilang / Penyebut</div>
          <div>IKK 1.b.6</div>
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
        <div>
          {isRekap
            ? 'PERSENTASE PELAYANAN KESEHATAN BALITA SESUAI STANDAR'
            : 'RINCIAN DATA PELAYANAN KESEHATAN BALITA SESUAI STANDAR'}
        </div>
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLE */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan Balita pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : isRekap ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[34px]">No</th>
              <th className="w-[115px]">Kecamatan</th>
              <th className="w-[130px]">Rumah Sakit / Puskesmas</th>
              <th className="w-[165px]">
                Jumlah Balita Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th className="w-[125px]">Jumlah Sasaran Balita</th>
              <th className="w-[82px]">Capaian (%)</th>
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
                const dil = getBalitaDilayaniTotal(fac);
                const sas = getBalitaSasaranTotal(fac);
                const capaian = computeBalitaCapaian(dil, sas);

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
                      {formatAngkaLaporan(dil)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(sas)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatCapaianAngka(capaian)}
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
                {formatAngkaLaporan(stats.totalDilayani)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalSasaran)}
              </td>
              <td className="text-center font-mono-num">
                {formatCapaianAngka(stats.capaianPersen)}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      ) : (
        <table className="report-table text-[9.5px]">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[26px]">No</th>
              <th rowSpan={2} className="w-[82px]">Kecamatan</th>
              <th rowSpan={2} className="w-[84px]">Rumah Sakit / Puskesmas</th>
              <th colSpan={4}>
                Jumlah Balita Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th colSpan={4}>Jumlah Sasaran Balita</th>
              <th rowSpan={2} className="w-[46px]">Capaian (%)</th>
              <th rowSpan={2} className="w-[34px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[46px]">Usia 12-23 Bulan</th>
              <th className="w-[46px]">Usia 24-35 Bulan</th>
              <th className="w-[46px]">Usia 36-59 Bulan</th>
              <th className="w-[46px]">Total</th>
              <th className="w-[46px]">Usia 12-23 Bulan</th>
              <th className="w-[46px]">Usia 24-35 Bulan</th>
              <th className="w-[46px]">Usia 36-59 Bulan</th>
              <th className="w-[46px]">Total</th>
            </tr>
            <tr className="text-center italic font-normal bg-white text-[9px]">
              <th>(1)</th>
              <th>(2)</th>
              <th>(3)</th>
              <th>(4)</th>
              <th>(5)</th>
              <th>(6)</th>
              <th>(7)</th>
              <th>(8)</th>
              <th>(9)</th>
              <th>(10)</th>
              <th>(11)</th>
              <th>(12)</th>
              <th>(13)</th>
            </tr>
          </thead>
          <tbody>
            {stats.kecamatanGroups.map((kg) =>
              kg.facilities.map((fac, idx) => {
                const isFirst = idx === 0;
                const span = kg.facilities.length;
                const dil = getBalitaDilayaniTotal(fac);
                const sas = getBalitaSasaranTotal(fac);
                const capaian = computeBalitaCapaian(dil, sas);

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
                      {formatAngkaLaporan(fac.dilayani12_23)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.dilayani24_35)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.dilayani36_59)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(dil)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.sasaran12_23)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.sasaran24_35)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.sasaran36_59)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(sas)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatCapaianAngka(capaian)}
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
                {formatAngkaLaporan(stats.totalDilayani12_23)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalDilayani24_35)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalDilayani36_59)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalDilayani)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalSasaran12_23)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalSasaran24_35)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalSasaran36_59)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalSasaran)}
              </td>
              <td className="text-center font-mono-num">
                {formatCapaianAngka(stats.capaianPersen)}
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
