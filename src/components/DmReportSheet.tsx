import React from 'react';
import { DmFacilityRecord, DmFormatId } from '../types/diabetes';
import { ReportHeaderSettings } from '../types/report';
import { computeDmSummaryStats } from '../utils/dmHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface DmReportSheetProps {
  format: DmFormatId;
  records: DmFacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const DmReportSheet: React.FC<DmReportSheetProps> = ({
  format,
  records,
  tahun,
  header,
}) => {
  const stats = computeDmSummaryStats(records);
  const { groups } = stats;
  const isFormat1 = format === 'dm_format1';

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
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

      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="mt-3 flex justify-end">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          {isFormat1 ? (
            <>
              <div>Format Data Pendukung</div>
              <div>Pembilang</div>
              <div>IKK 1.b.11</div>
            </>
          ) : (
            <>
              <div>Format Data Pendukung</div>
              <div>Pembilang / Penyebut</div>
              <div>IKK 1.b.8</div>
            </>
          )}
        </div>
      </div>

      {/* REPORT TITLE */}
      <div className="mt-3 mb-4 text-center text-[11.5px] font-bold leading-snug text-black uppercase px-2">
        <div>
          {isFormat1
            ? 'JUMLAH PENDERITA DIABETES MELITUS USIA ≥ 15 TAHUN'
            : 'JUMLAH ESTIMASI PENDERITA DIABETES MELITUS USIA ≥ 15 TAHUN'}
        </div>
        <div>DI DALAM WILAYAH KERJA KABUPATEN/KOTA</div>
        <div>YANG MENDAPATKAN PELAYANAN KESEHATAN SESUAI STANDAR</div>
        <div>DALAM KURUN WAKTU SATU TAHUN</div>
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLES */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : isFormat1 ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[30px]">No</th>
              <th rowSpan={2} className="w-[94px]">Kecamatan</th>
              <th rowSpan={2} className="w-[138px]">Fasyankes</th>
              <th colSpan={4}>
                Jumlah Penderita Diabetes Melitus (DM) ≥ 15 Tahun Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th rowSpan={2} className="w-[66px]">Jumlah (Fasyankes)</th>
              <th rowSpan={2} className="w-[66px]">Jumlah (Kecamatan)</th>
              <th rowSpan={2} className="w-[46px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[66px]">Pemeriksaan Klinis</th>
              <th className="w-[68px]">Pemeriksaan Penunjang</th>
              <th className="w-[66px]">Terapi Non Farmakologi</th>
              <th className="w-[66px]">Terapi Farmakologi</th>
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
              <th>(9)</th>
              <th>(10)</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) =>
              group.facilities.map((fac, idx) => (
                <tr key={fac.id}>
                  {idx === 0 && (
                    <>
                      <td rowSpan={group.facilities.length} className="text-center align-middle">
                        {group.kecamatanNo}
                      </td>
                      <td rowSpan={group.facilities.length} className="align-middle">
                        {group.kecamatan}
                      </td>
                    </>
                  )}
                  <td className="align-middle">{fac.fasyankes}</td>
                  <td className="text-center align-middle font-mono-num">
                    {formatAngkaLaporan(fac.pemeriksaanKlinis)}
                  </td>
                  <td className="text-center align-middle font-mono-num">
                    {formatAngkaLaporan(fac.pemeriksaanPenunjang)}
                  </td>
                  <td className="text-center align-middle font-mono-num">
                    {formatAngkaLaporan(fac.terapiNonFarmakologi)}
                  </td>
                  <td className="text-center align-middle font-mono-num">
                    {formatAngkaLaporan(fac.terapiFarmakologi)}
                  </td>
                  <td className="text-center align-middle font-mono-num">
                    {formatAngkaLaporan(fac.jumlahFasyankes)}
                  </td>
                  {idx === 0 && (
                    <td
                      rowSpan={group.facilities.length}
                      className="text-center align-middle font-mono-num"
                    >
                      {formatAngkaLaporan(group.totalFasyankes)}
                    </td>
                  )}
                  <td className="align-middle">{fac.ket || ''}</td>
                </tr>
              ))
            )}
            <tr className="font-bold">
              <td colSpan={3} className="text-center">
                Jumlah
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalKlinis)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPenunjang)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalNonFarmakologi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalFarmakologi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalFasyankes)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalFasyankes)}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      ) : (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[38px]">No</th>
              <th className="w-[130px]">Kecamatan</th>
              <th className="w-[185px]">Fasyankes</th>
              <th className="w-[140px]">Jumlah Penduduk Usia ≥ 15 Tahun</th>
              <th className="w-[145px]">Estimasi Jumlah Penderita Diabetes Melitus</th>
              <th className="w-[64px]">Ket</th>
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
            {groups.map((group) =>
              group.facilities.map((fac, idx) => {
                const shouldMergeCols = group.mergeFormat2 && group.facilities.length > 1;
                return (
                  <tr key={fac.id}>
                    {idx === 0 && (
                      <>
                        <td rowSpan={group.facilities.length} className="text-center align-middle">
                          {group.kecamatanNo}
                        </td>
                        <td rowSpan={group.facilities.length} className="align-middle">
                          {group.kecamatan}
                        </td>
                      </>
                    )}
                    <td className="align-middle">{fac.fasyankes}</td>
                    {shouldMergeCols ? (
                      idx === 0 && (
                        <>
                          <td
                            rowSpan={group.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatAngkaLaporan(group.totalPenduduk15)}
                          </td>
                          <td
                            rowSpan={group.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatAngkaLaporan(group.totalEstimasiDm)}
                          </td>
                        </>
                      )
                    ) : (
                      <>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.pendudukUsia15)}
                        </td>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.estimasiDm)}
                        </td>
                      </>
                    )}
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
                {formatAngkaLaporan(stats.totalPenduduk15)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalEstimasiDm)}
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
