import React from 'react';
import { FacilityRecord, ReportFormatId, ReportHeaderSettings } from '../types/report';
import { computeSummaryStats, formatAngkaLaporan, formatPersen } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface ReportSheetProps {
  format: ReportFormatId;
  records: FacilityRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const ReportSheet: React.FC<ReportSheetProps> = ({ format, records, tahun, header }) => {
  const stats = computeSummaryStats(records);
  const { groups } = stats;

  const isFormat1 = format === 'format1';

  const getTitle = () => {
    if (format === 'format1' || format === 'format2') {
      return 'JUMLAH ORANG DENGAN RESIKO TERINFEKSI HIV (IBU HAMIL, PASIEN IMS, PASIEN TBC, WPS, LSL, PENASUN, WBP, DAN TRANSGENDER/WARIA) YANG MENDAPATKAN PELAYANAN SESUAI STANDAR DALAM KURUN WAKTU SATU TAHUN';
    }
    if (format === 'format3') {
      return 'JUMLAH ORANG DENGAN RESIKO TERINFEKSI HIV YANG TERLAYANI';
    }
    return 'RINCIAN ORANG DENGAN RESIKO TERINFEKSI HIV YANG TERLAYANI';
  };

  return (
    <div className="report-sheet mx-auto w-full max-w-[900px] border border-slate-300 bg-white px-8 py-9 shadow-sm sm:px-12 sm:py-11">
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
        {/* Double Rule under Kop Surat */}
        <div className="mt-2.5 border-t-[2.5px] border-black" />
        <div className="mt-[2px] border-t border-black" />
      </div>

      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="mt-3 flex justify-end">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[136px]">
          {isFormat1 ? (
            <>
              <div>Format Data Pendukung</div>
              <div>Pembilang</div>
              <div>{header.kodeIkk}</div>
            </>
          ) : (
            <>
              <div>Format Sumber Data</div>
              <div>Pendukung</div>
              <div>{header.kodeIkk}</div>
            </>
          )}
        </div>
      </div>

      {/* REPORT TITLE */}
      <div className="mt-3 mb-4 text-center text-[11.5px] font-bold leading-snug text-black uppercase px-2">
        <div>{getTitle()}</div>
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLES */}
      {records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : (
        <>
          {format === 'format1' && (
            <table className="report-table">
              <thead>
                <tr className="text-center font-bold bg-white">
                  <th rowSpan={2} className="w-[34px]">No</th>
                  <th rowSpan={2} className="w-[105px]">Kecamatan</th>
                  <th rowSpan={2} className="w-[145px]">Fasyankes</th>
                  <th colSpan={2}>
                    Jumlah Orang Dengan Resiko Terinfeksi HIV (Ibu Hamil, Pasien IMS, Pasien TBC, WPS, LSL, Penasun, WBP, dan Transgender/Waria) yang mendapatkan Pelayanan sesuai standar
                  </th>
                  <th rowSpan={2} className="w-[68px]">Jumlah (Fasyankes)</th>
                  <th rowSpan={2} className="w-[68px]">Jumlah (Kecamatan)</th>
                  <th rowSpan={2} className="w-[54px]">Ket</th>
                </tr>
                <tr className="text-center font-bold bg-white">
                  <th className="w-[78px]">Edukasi Perilaku Beresiko</th>
                  <th className="w-[68px]">Skrining</th>
                </tr>
                <tr className="text-center font-normal bg-white text-[10px]">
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
                      <td className="text-right align-middle font-mono-num">
                        {formatAngkaLaporan(fac.edukasi)}
                      </td>
                      <td className="text-right align-middle font-mono-num">
                        {formatAngkaLaporan(fac.skrining)}
                      </td>
                      <td className="text-right align-middle font-mono-num">
                        {formatAngkaLaporan(fac.jumlahTerlayani)}
                      </td>
                      {idx === 0 && (
                        <td
                          rowSpan={group.facilities.length}
                          className="text-right align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(group.totalTerlayani)}
                        </td>
                      )}
                      <td className="align-middle">{fac.ketFormat1 || ''}</td>
                    </tr>
                  ))
                )}
                <tr className="font-bold">
                  <td colSpan={3} className="text-center">
                    Jumlah
                  </td>
                  <td className="text-right font-mono-num">
                    {formatAngkaLaporan(stats.totalEdukasi)}
                  </td>
                  <td className="text-right font-mono-num">
                    {formatAngkaLaporan(stats.totalSkrining)}
                  </td>
                  <td className="text-right font-mono-num">
                    {formatAngkaLaporan(stats.totalTerlayani)}
                  </td>
                  <td className="text-right font-mono-num">
                    {formatAngkaLaporan(stats.totalTerlayani)}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}

          {format === 'format2' && (
            <table className="report-table">
              <thead>
                <tr className="text-center font-bold bg-white">
                  <th className="w-[38px]">No</th>
                  <th className="w-[130px]">Kecamatan</th>
                  <th className="w-[175px]">Fasyankes</th>
                  <th>
                    Jumlah Orang Dengan Resiko Terinfeksi HIV (Ibu Hamil, Pasien IMS, Pasien TBC, WPS, LSL, Penasun, WBP, dan Transgender/Waria)
                  </th>
                  <th className="w-[64px]">Ket</th>
                </tr>
                <tr className="text-center font-normal bg-white text-[10px]">
                  <th>(1)</th>
                  <th>(2)</th>
                  <th>(3)</th>
                  <th>(4)</th>
                  <th>(5)</th>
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
                      {idx === 0 && (
                        <td
                          rowSpan={group.facilities.length}
                          className="text-center align-middle font-mono-num"
                        >
                          {formatAngkaLaporan(group.totalResiko)}
                        </td>
                      )}
                      <td className="align-middle">{fac.ketFormat1 || ''}</td>
                    </tr>
                  ))
                )}
                <tr className="font-bold">
                  <td colSpan={3} className="text-center">
                    Jumlah
                  </td>
                  <td className="text-center font-mono-num">
                    {formatAngkaLaporan(stats.totalResiko)}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}

          {format === 'format3' && (
            <table className="report-table">
              <thead>
                <tr className="text-center font-bold bg-white">
                  <th className="w-[38px]">No</th>
                  <th className="w-[115px]">Kecamatan</th>
                  <th className="w-[165px]">Rumah Sakit / Puskesmas</th>
                  <th className="w-[115px]">Jumlah Orang dengan Resiko HIV</th>
                  <th className="w-[115px]">Jumlah Orang dengan Resiko HIV yang terlayani</th>
                  <th className="w-[95px]">Proporsi Orang yang Terlayani</th>
                  <th className="w-[54px]">Ket</th>
                </tr>
                <tr className="text-center font-normal bg-white text-[10px]">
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
                      {idx === 0 && (
                        <>
                          <td
                            rowSpan={group.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatAngkaLaporan(group.totalResiko)}
                          </td>
                          <td
                            rowSpan={group.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatAngkaLaporan(group.totalTerlayani)}
                          </td>
                          <td
                            rowSpan={group.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatPersen(group.proporsiPersen)}
                          </td>
                        </>
                      )}
                      <td className="align-middle">{fac.ketFormat1 || ''}</td>
                    </tr>
                  ))
                )}
                <tr className="font-bold">
                  <td colSpan={3} className="text-center">
                    Jumlah
                  </td>
                  <td className="text-center font-mono-num">
                    {formatAngkaLaporan(stats.totalResiko)}
                  </td>
                  <td className="text-center font-mono-num">
                    {formatAngkaLaporan(stats.totalTerlayani)}
                  </td>
                  <td className="text-center font-mono-num">
                    {formatPersen(stats.proporsiTotal)}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}

          {format === 'format4' && (
            <table className="report-table">
              <thead>
                <tr className="text-center font-bold bg-white">
                  <th className="w-[34px]">No</th>
                  <th className="w-[95px]">Kecamatan</th>
                  <th className="w-[125px]">Rumah Sakit / Puskesmas</th>
                  <th className="w-[115px]">Kelompok Resiko</th>
                  <th className="w-[88px]">Sudah Terlayani / Belum</th>
                  <th className="w-[155px]">Jenis Pelayanan</th>
                  <th className="w-[72px]">Ket</th>
                </tr>
                <tr className="text-center font-normal bg-white text-[10px]">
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
                      <td className="align-top leading-tight">
                        {fac.kelompokResiko.map((kr) => (
                          <div key={kr}>{kr}</div>
                        ))}
                      </td>
                      <td className="text-center align-middle">{fac.statusPelayanan}</td>
                      <td className="align-top leading-tight">
                        {fac.layananKT && <div>1. Konseling &amp; Testing (KT)</div>}
                        {fac.layananPDP && (
                          <div>2. Perawatan, Dukungan, dan Pengobatan (PDP)</div>
                        )}
                      </td>
                      <td className="align-middle">{fac.ketFormat4 || ''}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </>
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
