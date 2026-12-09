import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ReportHeaderSettings } from '../types/report';
import { OdgjFacilityRecord, OdgjFormatId, OdgjPatientRecord } from '../types/odgj';
import { computeOdgjSummaryStats } from '../utils/odgjHelpers';
import { formatAngkaLaporan } from '../utils/reportHelpers';
import { SerangCrestSvg } from './SerangCrestSvg';

interface OdgjReportSheetProps {
  format: OdgjFormatId;
  records: OdgjFacilityRecord[];
  patients: OdgjPatientRecord[];
  tahun: number;
  header: ReportHeaderSettings;
}

const PAGE_SIZE = 100;

export const OdgjReportSheet: React.FC<OdgjReportSheetProps> = ({
  format,
  records,
  patients,
  tahun,
  header,
}) => {
  const stats = useMemo(() => computeOdgjSummaryStats(records, patients), [records, patients]);

  const sortedPatients = useMemo(
    () => [...patients].sort((a, b) => a.nomor - b.nomor),
    [patients]
  );

  const [page, setPage] = useState(1);
  const [showAllPatients, setShowAllPatients] = useState(false);

  const totalPages = Math.max(1, Math.ceil(sortedPatients.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [sortedPatients.length, format]);

  const visiblePatients = useMemo(() => {
    if (showAllPatients) return sortedPatients;
    const start = (page - 1) * PAGE_SIZE;
    return sortedPatients.slice(start, start + PAGE_SIZE);
  }, [sortedPatients, page, showAllPatients]);

  const boxInfo =
    format === 'odgj_format1'
      ? { line1: 'Format Data Pendukung', line2: 'Pembilang', line3: 'IKK 1.b.11' }
      : format === 'odgj_format2'
        ? { line1: 'Format Data Pendukung', line2: 'Penyebut', line3: 'IKK 1.b.12' }
        : { line1: 'Format Sumber Data', line2: 'Pendukung Pembilang', line3: 'IKK 1.b.12' };

  const titleLines =
    format === 'odgj_format1'
      ? [
          'JUMLAH ORANG DENGAN GANGGUAN JIWA BERAT',
          'DI WILAYAH KERJA KABUPATEN/KOTA',
          'YANG MENDAPATKAN PELAYANAN KESEHATAN SESUAI STANDAR',
          'DALAM KURUN WAKTU SATU TAHUN',
        ]
      : format === 'odgj_format2'
        ? [
            'JUMLAH ORANG DENGAN GANGGUAN JIWA BERAT',
            'BERDASARKAN PROYEKSI',
            'DI WILAYAH KERJA KABUPATEN/KOTA',
            'DALAM KURUN WAKTU SATU TAHUN YANG SAMA',
          ]
        : [
            'RINCIAN JUMLAH ORANG DENGAN GANGGUAN JIWA BERAT',
            'DI DALAM WILAYAH KERJA KABUPATEN/KOTA',
            'YANG MENDAPATKAN PELAYANAN KESEHATAN SESUAI STANDAR',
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
      {format !== 'odgj_format3' && records.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data fasilitas pelayanan kesehatan ODGJ Berat pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : format === 'odgj_format1' ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th rowSpan={2} className="w-[30px]">No</th>
              <th rowSpan={2} className="w-[96px]">Kecamatan</th>
              <th rowSpan={2} className="w-[100px]">Fasyankes</th>
              <th colSpan={4}>
                Jumlah ODGJ Berat Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar
              </th>
              <th rowSpan={2} className="w-[68px]">Jumlah (Fasyankes)</th>
              <th rowSpan={2} className="w-[70px]">Jumlah (Kecamatan)</th>
              <th rowSpan={2} className="w-[42px]">Ket</th>
            </tr>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[78px]">Pemeriksaan Kesehatan Jiwa</th>
              <th className="w-[82px]">Tata Laksana medis dan nonmedis</th>
              <th className="w-[58px]">Edukasi</th>
              <th className="w-[78px]">Pelayanan Berkelanjutan</th>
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
                      {formatAngkaLaporan(fac.pemeriksaanKesehatanJiwa)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.tataLaksana)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.edukasi)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.pelayananBerkelanjutan)}
                    </td>
                    <td className="text-center align-middle font-mono-num">
                      {formatAngkaLaporan(fac.jumlahFasyankes)}
                    </td>
                    {isFirst && (
                      <td rowSpan={span} className="text-center align-middle font-mono-num">
                        {formatAngkaLaporan(kg.totalFasyankes)}
                      </td>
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
                {formatAngkaLaporan(stats.totalPemeriksaanJiwa)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalTataLaksana)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalEdukasi)}
              </td>
              <td className="text-center font-mono-num">
                {formatAngkaLaporan(stats.totalPelayananBerkelanjutan)}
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
      ) : format === 'odgj_format2' ? (
        <table className="report-table">
          <thead>
            <tr className="text-center font-bold bg-[#d9d9d9]">
              <th className="w-[38px]">No</th>
              <th className="w-[130px]">Kecamatan</th>
              <th className="w-[180px]">Fasyankes</th>
              <th className="w-[190px]">Jumlah Penderita ODGJ Berat Berdasarkan Proyeksi</th>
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
                      {formatAngkaLaporan(fac.proyeksi)}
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
                {formatAngkaLaporan(stats.totalProyeksi)}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      ) : sortedPatients.length === 0 ? (
        <div className="border border-black py-10 text-center text-[12px] italic text-neutral-700">
          Belum ada data rincian pasien ODGJ Berat pada periode Tahun {tahun}. Silakan tambahkan data pada menu Input &amp; Kelola Data.
        </div>
      ) : (
        <>
          <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-sans text-slate-700">
            <div className="font-mono-num">
              {showAllPatients ? (
                <>
                  Menampilkan seluruh <strong>{formatAngkaLaporan(sortedPatients.length)}</strong>{' '}
                  baris rincian
                </>
              ) : (
                <>
                  Halaman <strong>{page}</strong> / {totalPages} · Baris{' '}
                  <strong>{formatAngkaLaporan((page - 1) * PAGE_SIZE + 1)}</strong>–
                  <strong>
                    {formatAngkaLaporan(Math.min(page * PAGE_SIZE, sortedPatients.length))}
                  </strong>{' '}
                  dari <strong>{formatAngkaLaporan(sortedPatients.length)}</strong>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {!showAllPatients && (
                <>
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-0.5 rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 hover:bg-slate-100"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-0.5 rounded border border-slate-300 bg-white px-2 py-1 disabled:opacity-40 hover:bg-slate-100"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setShowAllPatients((v) => !v)}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-teal-800 hover:bg-teal-50"
              >
                {showAllPatients ? 'Mode Halaman (100/hal)' : 'Tampilkan Semua Baris'}
              </button>
            </div>
          </div>

          <table className="report-table">
            <thead>
              <tr className="text-center font-bold bg-[#d9d9d9]">
                <th className="w-[46px]">No</th>
                <th className="w-[155px]">Nama</th>
                <th className="w-[130px]">Rumah Sakit / Puskesmas</th>
                <th className="w-[105px]">Kecamatan</th>
                <th className="w-[90px]">Sudah terlayani / Belum</th>
                <th className="w-[140px]">Jenis Pelayanan</th>
                <th className="w-[42px]">Ket</th>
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
              {visiblePatients.map((pt) => (
                <tr key={pt.id}>
                  <td className="text-center font-mono-num">{pt.nomor}</td>
                  <td>{pt.nama}</td>
                  <td>{pt.fasyankes}</td>
                  <td>{pt.kecamatan}</td>
                  <td className="text-center">{pt.statusTerlayani}</td>
                  <td className="text-center">{pt.jenisPelayanan}</td>
                  <td>{pt.ket || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
