import React, { useMemo } from 'react';
import { HipertensiFacilityRecord, HipertensiFormatId } from '../types/hipertensi';
import { ReportHeaderSettings } from '../types/report';
import { computeHipertensiSummaryStats } from '../utils/hipertensiHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface HipertensiReportSheetProps {
  format: HipertensiFormatId;
  records: HipertensiFacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const HipertensiReportSheet: React.FC<HipertensiReportSheetProps> = ({
  format,
  records,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeHipertensiSummaryStats(records), [records]);
  const isPembilang = format === 'ht_pembilang';

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          {isPembilang ? (
            <>
              <div>Format Data Pendukung</div>
              <div>Pembilang</div>
              <div>IKK 1.b.10</div>
            </>
          ) : (
            <>
              <div>Format Data Pendukung</div>
              <div>Penyebut</div>
              <div>IKK 1.b.8</div>
            </>
          )}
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
            <div>JUMLAH PENDERITA HIPERTENSI USIA ≥ 15 TAHUN DI DALAM WILAYAH KERJA</div>
            <div>KABUPATEN/KOTA YANG MENDAPATKAN PELAYANAN KESEHATAN SESUAI STANDAR</div>
            <div>DALAM KURUN WAKTU SATU TAHUN</div>
          </>
        ) : (
          <>
            <div>JUMLAH ESTIMASI PENDERITA HIPERTENSI USIA ≥ 15 TAHUN YANG BERADA</div>
            <div>DI DALAM WILAYAH KERJANYA BERDASARKAN ANGKA PREVALENSI</div>
            <div>KABUPATEN/KOTA DALAM KURUN WAKTU SATU TAHUN YANG SAMA</div>
          </>
        )}
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLES */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan Hipertensi pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : isPembilang ? (
        <table className="report-table text-[9.5px]">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[28px]">No</th>
              <th rowSpan={2} className="w-[88px]">Kecamatan</th>
              <th rowSpan={2} className="w-[130px]">Fasyankes</th>
              <th colSpan={4}>
                Jumlah Penderita Hipertensi Usia ≥ 15 Tahun Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th rowSpan={2} className="w-[62px]">Jumlah (Fasyankes)</th>
              <th rowSpan={2} className="w-[62px]">Jumlah (Kecamatan)</th>
              <th rowSpan={2} className="w-[42px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[62px]">Pengukuran Tekanan Darah</th>
              <th className="w-[68px]">Pelayanan Edukasi Non Farmakologi</th>
              <th className="w-[62px]">Pelayanan Farmakologi</th>
              <th className="w-[70px]">Konseling Kepatuhan Terapi Non Farmakologi</th>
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
                        {formatAngkaLaporan(fac.pengukuranTekananDarah)}
                      </td>
                      <td className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(fac.edukasiNonFarmakologi)}
                      </td>
                      <td className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(fac.pelayananFarmakologi)}
                      </td>
                      <td className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(fac.konselingKepatuhan)}
                      </td>
                      <td className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(fac.jumlahFasyankes)}
                      </td>
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(sg.totalFasyankes)}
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
                {formatAngkaLaporan(stats.totalTekananDarah)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalEdukasi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalFarmakologi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalKonseling)}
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
              <th className="w-[125px]">Kecamatan</th>
              <th className="w-[180px]">Fasyankes</th>
              <th className="w-[140px]">Jumlah Penduduk Usia ≥ 15 Tahun</th>
              <th className="w-[145px]">Estimasi Jumlah Penderita Hipertensi</th>
              <th className="w-[62px]">Ket</th>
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
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(sg.totalPenduduk15)}
                        </td>
                      )}
                      {showSub && (
                        <td
                          rowSpan={subSpan}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(sg.totalEstimasiHt)}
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
                {formatAngkaLaporan(stats.totalPenduduk15)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalEstimasiHt)}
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
