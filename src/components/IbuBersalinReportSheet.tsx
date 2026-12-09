import React, { useMemo } from 'react';
import { IbuBersalinFacilityRecord, IbuBersalinFormatId } from '../types/ibuBersalin';
import { ReportHeaderSettings } from '../types/report';
import { computeIbuBersalinSummaryStats } from '../utils/ibuBersalinHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface IbuBersalinReportSheetProps {
  format: IbuBersalinFormatId;
  records: IbuBersalinFacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const IbuBersalinReportSheet: React.FC<IbuBersalinReportSheetProps> = ({
  format,
  records,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeIbuBersalinSummaryStats(records), [records]);
  const isPembilang = format === 'ib_pembilang';

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          <div>Format Data Pendukung</div>
          <div>{isPembilang ? 'Pembilang' : 'Penyebut'}</div>
          <div>IKK 1.b.4</div>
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
        {isPembilang ? (
          <>
            <div>JUMLAH IBU BERSALIN YANG MENDAPATKAN PELAYANAN PERSALINAN</div>
            <div>SESUAI STANDAR DI FASILITAS PELAYANAN KESEHATAN DI WILAYAH</div>
            <div>KERJA KABUPATEN /KOTA DALAM KURUN WAKTU SATU TAHUN</div>
          </>
        ) : (
          <>
            <div>JUMLAH SASARAN IBU BERSALIN DI WILAYAH KERJA KABUPATEN/KOTA</div>
            <div>TERSEBUT DALAM KURUN WAKTU SATU TAHUN YANG SAMA</div>
          </>
        )}
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLE */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan Ibu Bersalin pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : isPembilang ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[34px]">
                No
              </th>
              <th rowSpan={2} className="w-[120px]">
                Kecamatan
              </th>
              <th rowSpan={2} className="w-[138px]">
                Rumah Sakit / Puskesmas
              </th>
              <th colSpan={2}>
                Jumlah Ibu Bersalin Yang Mendapatkan Pelayanan Persalinan Sesuai Standar
              </th>
              <th rowSpan={2} className="w-[82px]">
                Jumlah
              </th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[105px]">Persalinan Normal</th>
              <th className="w-[105px]">Persalinan Komplikasi</th>
            </tr>
            <tr className="text-center italic font-normal bg-white text-[9.5px]">
              <th>(1)</th>
              <th>(2)</th>
              <th>(3)</th>
              <th>(4)</th>
              <th>(5)</th>
              <th>(6)</th>
            </tr>
          </thead>
          <tbody>
            {stats.kecamatanGroups.map((kg) =>
              kg.facilities.map((fac, idx) => {
                const isFirst = idx === 0;
                const span = kg.facilities.length;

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
                      {formatAngkaLaporan(fac.persalinanNormal)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.persalinanKomplikasi)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.jumlahPelayanan)}
                    </td>
                  </tr>
                );
              })
            )}
            <tr className="font-bold">
              <td colSpan={3} className="text-center">
                Jumlah
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalNormal)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalKomplikasi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPelayanan)}
              </td>
            </tr>
          </tbody>
        </table>
      ) : (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[36px]">No</th>
              <th className="w-[130px]">Kecamatan</th>
              <th className="w-[160px]">Rumah Sakit / Puskesmas</th>
              <th className="w-[155px]">Jumlah Sasaran Ibu Bersalin</th>
              <th className="w-[68px]">Ket</th>
            </tr>
            <tr className="text-center italic font-normal bg-white text-[9.5px]">
              <th>(1)</th>
              <th>(2)</th>
              <th>(3)</th>
              <th>(4)</th>
              <th>(5)</th>
            </tr>
          </thead>
          <tbody>
            {stats.kecamatanGroups.map((kg) =>
              kg.facilities.map((fac, idx) => {
                const isFirst = idx === 0;
                const span = kg.facilities.length;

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
                      {formatAngkaLaporan(fac.sasaranIbuBersalin)}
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
                {formatAngkaLaporan(stats.totalSasaran)}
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
