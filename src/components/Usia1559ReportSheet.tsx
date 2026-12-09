import React, { useMemo } from 'react';
import { ReportHeaderSettings } from '../types/report';
import { Usia1559FacilityRecord } from '../types/usia1559';
import { formatCapaianAngka } from '../utils/bblHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { computeUsia1559SummaryStats } from '../utils/usia1559Helpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface Usia1559ReportSheetProps {
  records: Usia1559FacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const Usia1559ReportSheet: React.FC<Usia1559ReportSheetProps> = ({
  records,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeUsia1559SummaryStats(records), [records]);

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          <div>Format Data Pendukung</div>
          <div>Pembilang / Penyebut</div>
          <div>IKK 1.b.8</div>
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
        <div>PERSENTASE ORANG USIA 15-59 TAHUN</div>
        <div>MENDAPATKAN SKRINING KESEHATAN SESUAI STANDAR</div>
        <div className="mt-0.5">DI {header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLE */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan Usia 15-59 Tahun pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : (
        <table className="report-table text-[10px]">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[30px]">No</th>
              <th rowSpan={2} className="w-[95px]">Kecamatan</th>
              <th rowSpan={2} className="w-[155px]">Rumah Sakit / Puskesmas</th>
              <th colSpan={2}>
                Jumlah Warga Negara Usia 15 tahun s.d 59 tahun Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th rowSpan={2} className="w-[86px]">Jumlah Orang Usia 15-59 tahun</th>
              <th rowSpan={2} className="w-[62px]">Capaian (%)</th>
              <th rowSpan={2} className="w-[46px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[78px]">Jumlah (Fasyankes)</th>
              <th className="w-[78px]">Jumlah (Kecamatan)</th>
            </tr>
            <tr className="text-center italic font-normal bg-white text-[9.5px]">
              <th>(1)</th>
              <th>(2)</th>
              <th>(3)</th>
              <th>(4)</th>
              <th>(5)</th>
              <th>(6)</th>
              <th>(7)</th>
              <th>(8)</th>
            </tr>
          </thead>
          <tbody>
            {stats.kecamatanGroups.map((kg) => {
              let renderedKecHeader = false;
              return kg.subGroups.map((sg) =>
                sg.facilities.map((fac, idx) => {
                  const showKec = !renderedKecHeader;
                  renderedKecHeader = true;
                  const showSub = idx === 0;
                  const subSpan = sg.facilities.length;

                  return (
                    <tr key={fac.id}>
                      {showKec && (
                        <td rowSpan={kg.totalRows} className="text-center align-middle">
                          {kg.kecamatanNo}
                        </td>
                      )}
                      {showKec && (
                        <td rowSpan={kg.totalRows} className="align-middle">
                          {kg.kecamatan}
                        </td>
                      )}
                      <td className="align-middle">{fac.fasyankes}</td>
                      <td className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(fac.jumlahFasyankes)}
                      </td>
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(sg.totalDilayani)}
                        </td>
                      )}
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(sg.totalSasaran)}
                        </td>
                      )}
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {sg.capaianDisplay}
                        </td>
                      )}
                      <td className="align-middle">{fac.ket || ''}</td>
                    </tr>
                  );
                })
              );
            })}
            <tr className="font-bold">
              <td colSpan={3} className="text-center">
                Jumlah
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalDilayani)}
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
