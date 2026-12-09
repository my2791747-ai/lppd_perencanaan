import React, { useMemo } from 'react';
import { ReportHeaderSettings } from '../types/report';
import { TbcFacilityRecord, TbcFormatId, TbcPatientRecord } from '../types/tbc';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { computeTbcSummaryStats } from '../utils/tbcHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface TbcReportSheetProps {
  format: TbcFormatId;
  records: TbcFacilityRecord[];
  patients: TbcPatientRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

export const TbcReportSheet: React.FC<TbcReportSheetProps> = ({
  format,
  records,
  patients,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeTbcSummaryStats(records, patients), [records, patients]);

  const sortedPatients = useMemo(
    () => [...patients].sort((a, b) => a.nomor - b.nomor),
    [patients]
  );

  const boxInfo =
    format === 'tbc_format1'
      ? { line1: 'Format Data Pendukung', line2: 'Pembilang', line3: 'IKK 1.b.13' }
      : format === 'tbc_format2'
        ? { line1: 'Format Sumber Data', line2: 'Pendukung', line3: 'IKK 1.b.13' }
        : { line1: 'Format Sumber Data', line2: 'Pendukung Pembilang', line3: 'IKK 1.b.13' };

  const titleLines =
    format === 'tbc_format1'
      ? [
          'JUMLAH ORANG TERDUGA TUBERKULOSIS YANG DILAKUKAN PEMERIKSAAN PENUNJANG',
          'DALAM KURUN WAKTU SATU TAHUN',
        ]
      : format === 'tbc_format2'
        ? [
            'JUMLAH PERKIRAAN ORANG YANG TERDUGA TUBERKULOSIS',
            'DALAM KURUN WAKTU SATU TAHUN YANG SAMA',
          ]
        : [
            'RINCIAN JUMLAH TERDUGA TUBERKULOSIS YANG DILAKUKAN PEMERIKSAAN',
            'DALAM KURUN WAKTU SATU TAHUN',
          ];

  return (
    <div className="report-sheet mx-auto w-full max-w-[960px] border border-slate-300 bg-white px-7 py-9 shadow-sm sm:px-11 sm:py-10">
      {/* BOXED FORMAT CODE TOP-RIGHT */}
      <div className="flex justify-end mb-1.5">
        <div className="border border-black px-3 py-1 text-center text-[10.5px] font-bold leading-snug text-black min-w-[144px]">
          <div>{boxInfo.line1}</div>
          <div>{boxInfo.line2}</div>
          <div>{boxInfo.line3}</div>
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
        {titleLines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        <div className="mt-0.5">{header.kabupatenHeader}</div>
        <div>TAHUN {tahun}</div>
      </div>

      {/* REPORT TABLES */}
      {format !== 'tbc_format3' && records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan TBC pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : format === 'tbc_format1' ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[30px]">No</th>
              <th rowSpan={2} className="w-[92px]">Kecamatan</th>
              <th rowSpan={2} className="w-[155px]">Fasyankes</th>
              <th colSpan={3}>Jumlah Orang Terduga TBC</th>
              <th rowSpan={2} className="w-[74px]">Jumlah (Fasyankes)</th>
              <th rowSpan={2} className="w-[76px]">Jumlah (Kecamatan)</th>
              <th rowSpan={2} className="w-[46px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[92px]">Pemeriksaan Klinis Berdasarkan Gejala dan Tanda</th>
              <th className="w-[82px]">Pemeriksaan Penunjang</th>
              <th className="w-[56px]">Edukasi</th>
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
            </tr>
          </thead>
          <tbody>
            {stats.noGroups.map((ng) =>
              ng.kecamatanGroups.map((kg, kIdx) =>
                kg.subGroups.map((sg, sIdx) =>
                  sg.facilities.map((fac, fIdx) => {
                    const isFirstInNo = kIdx === 0 && sIdx === 0 && fIdx === 0;
                    const isFirstInKec = sIdx === 0 && fIdx === 0;
                    const isFirstInSub = fIdx === 0;
                    const subRowSpan = sg.facilities.length;

                    return (
                      <tr key={fac.id}>
                        {isFirstInNo && (
                          <td rowSpan={ng.rowCount} className="text-center align-middle">
                            {ng.kecamatanNo}
                          </td>
                        )}
                        {isFirstInKec && (
                          <td rowSpan={kg.rowCount} className="align-middle">
                            {kg.kecamatan}
                          </td>
                        )}
                        <td className="align-middle">{fac.fasyankes}</td>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.pemeriksaanKlinis)}
                        </td>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.pemeriksaanPenunjang)}
                        </td>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.edukasi)}
                        </td>
                        <td className="text-center align-middle font-mono-num">
                          {formatAngkaLaporan(fac.jumlahFasyankes)}
                        </td>
                        {isFirstInSub && (
                          <td rowSpan={subRowSpan} className="text-center align-middle font-mono-num">
                            {formatAngkaLaporan(sg.totalFasyankes)}
                          </td>
                        )}
                        <td className="align-middle">{fac.ket || ''}</td>
                      </tr>
                    );
                  })
                )
              )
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
                {formatAngkaLaporan(stats.totalEdukasi)}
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
      ) : format === 'tbc_format2' ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[38px]">No</th>
              <th className="w-[125px]">Kecamatan</th>
              <th className="w-[230px]">Fasyankes</th>
              <th className="w-[165px]">Jumlah Perkiraan Orang Yang Terduga Tuberkulosis</th>
              <th className="w-[64px]">Ket</th>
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
            {stats.noGroups.map((ng) =>
              ng.kecamatanGroups.map((kg, kIdx) =>
                kg.subGroups.map((sg, sIdx) =>
                  sg.facilities.map((fac, fIdx) => {
                    const isFirstInNo = kIdx === 0 && sIdx === 0 && fIdx === 0;
                    const isFirstInKec = sIdx === 0 && fIdx === 0;
                    const isFirstInSub = fIdx === 0;

                    return (
                      <tr key={fac.id}>
                        {isFirstInNo && (
                          <td rowSpan={ng.rowCount} className="text-center align-middle">
                            {ng.kecamatanNo}
                          </td>
                        )}
                        {isFirstInKec && (
                          <td rowSpan={kg.rowCount} className="align-middle">
                            {kg.kecamatan}
                          </td>
                        )}
                        <td className="align-middle">{fac.fasyankes}</td>
                        {isFirstInSub && (
                          <td
                            rowSpan={sg.facilities.length}
                            className="text-center align-middle font-mono-num"
                          >
                            {formatAngkaLaporan(sg.totalPerkiraan)}
                          </td>
                        )}
                        <td className="align-middle">{fac.ket || ''}</td>
                      </tr>
                    );
                  })
                )
              )
            )}
            <tr className="font-bold">
              <td colSpan={3} className="text-center">
                Jumlah
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPerkiraan)}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      ) : sortedPatients.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data rincian pasien terduga TBC pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[46px]">No</th>
              <th className="w-[155px]">Nama</th>
              <th className="w-[215px]">Rumah Sakit / Puskesmas</th>
              <th className="w-[92px]">Kecamatan</th>
              <th className="w-[92px]">Sudah terlayani / Belum</th>
              <th className="w-[96px]">Jenis Pelayanan</th>
              <th className="w-[46px]">Ket</th>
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
            {sortedPatients.map((pt, idx) => {
              const prev = idx > 0 ? sortedPatients[idx - 1] : null;
              const hasGap = prev !== null && pt.nomor - prev.nomor > 1;
              return (
                <React.Fragment key={pt.id}>
                  {hasGap && (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center italic text-[10px] bg-neutral-50 text-neutral-600 py-1"
                      >
                        ··· Nomor {formatAngkaLaporan(prev!.nomor + 1)} s.d.{' '}
                        {formatAngkaLaporan(pt.nomor - 1)} (tercatat dalam lampiran registrasi terduga TBC) ···
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td className="text-center font-mono-num">{pt.nomor}</td>
                    <td>{pt.nama}</td>
                    <td>{pt.fasyankes}</td>
                    <td>{pt.kecamatan}</td>
                    <td className="text-center">{pt.statusTerlayani}</td>
                    <td className="text-center">{pt.jenisPelayanan}</td>
                    <td>{pt.ket || ''}</td>
                  </tr>
                </React.Fragment>
              );
            })}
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
