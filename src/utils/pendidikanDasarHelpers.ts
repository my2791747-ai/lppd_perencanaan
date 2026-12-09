import {
  PendidikanDasarFacilityRecord,
  PendidikanDasarFormatId,
  PendidikanDasarKecamatanGroup,
} from '../types/pendidikanDasar';
import { ReportHeaderSettings } from '../types/report';
import { formatCapaianAngka } from './bblHelpers';

export function getPddDilayaniTotal(r: PendidikanDasarFacilityRecord): number {
  return r.diSekolah + r.diPanti;
}

export function computePddCapaian(dilayani: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return (dilayani / sasaran) * 100;
}

export function groupPddByKecamatan(
  records: PendidikanDasarFacilityRecord[]
): PendidikanDasarKecamatanGroup[] {
  const map = new Map<number, PendidikanDasarFacilityRecord[]>();

  for (const rec of records) {
    const existing = map.get(rec.kecamatanNo);
    if (existing) {
      existing.push(rec);
    } else {
      map.set(rec.kecamatanNo, [rec]);
    }
  }

  return Array.from(map.keys())
    .sort((a, b) => a - b)
    .map((kecamatanNo) => {
      const facilities = map.get(kecamatanNo) || [];
      const totalDiSekolah = facilities.reduce((s, f) => s + f.diSekolah, 0);
      const totalDiPanti = facilities.reduce((s, f) => s + f.diPanti, 0);
      const totalDilayani = totalDiSekolah + totalDiPanti;
      const totalSasaran = facilities.reduce((s, f) => s + f.sasaran, 0);

      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalDiSekolah,
        totalDiPanti,
        totalDilayani,
        totalSasaran,
        capaianPersen: computePddCapaian(totalDilayani, totalSasaran),
      };
    });
}

export function computePddSummaryStats(records: PendidikanDasarFacilityRecord[]) {
  const kecamatanGroups = groupPddByKecamatan(records);
  const totalDiSekolah = records.reduce((s, r) => s + r.diSekolah, 0);
  const totalDiPanti = records.reduce((s, r) => s + r.diPanti, 0);
  const totalDilayani = totalDiSekolah + totalDiPanti;
  const totalSasaran = records.reduce((s, r) => s + r.sasaran, 0);
  const capaianPersen = computePddCapaian(totalDilayani, totalSasaran);
  const fasyankes100 = records.filter(
    (r) => r.sasaran > 0 && getPddDilayaniTotal(r) >= r.sasaran
  ).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalDiSekolah,
    totalDiPanti,
    totalDilayani,
    totalSasaran,
    capaianPersen,
    fasyankes100,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPendidikanDasarToCsv(
  format: PendidikanDasarFormatId,
  records: PendidikanDasarFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computePddSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'pdd_rekap') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang / Penyebut IKK 1.b.7 (Usia Pendidikan Dasar)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Jumlah Anak Usia Pendidikan Dasar Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar',
      'Jumlah Sasaran Anak Usia Pendidikan Dasar',
      'Capaian (%)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const dil = getPddDilayaniTotal(f);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          dil,
          f.sasaran,
          formatCapaianAngka(computePddCapaian(dil, f.sasaran)),
          f.ket || '',
        ]);
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalDilayani,
      stats.totalSasaran,
      formatCapaianAngka(stats.capaianPersen),
      '',
    ]);
  } else {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Rincian Data Pembilang / Penyebut IKK 1.b.7 (Usia Pendidikan Dasar)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Di Sekolah / Madrasah / Pondok Pesantren',
      'Di Panti/LKSA, Lapas/LPKA, dan Posyandu Remaja',
      'Total Dilayani',
      'Jumlah Sasaran Anak Usia Pendidikan Dasar',
      'Capaian (%)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const dil = getPddDilayaniTotal(f);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.diSekolah,
          f.diPanti,
          dil,
          f.sasaran,
          `${formatCapaianAngka(computePddCapaian(dil, f.sasaran))}%`,
          f.ket || '',
        ]);
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalDiSekolah,
      stats.totalDiPanti,
      stats.totalDilayani,
      stats.totalSasaran,
      `${formatCapaianAngka(stats.capaianPersen)}%`,
      '',
    ]);
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_Pendidikan_Dasar_${format === 'pdd_rekap' ? 'Rekap' : 'Rincian'}_IKK_1b7_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
