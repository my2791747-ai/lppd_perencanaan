import {
  IbuBersalinFacilityRecord,
  IbuBersalinFormatId,
  IbuBersalinKecamatanGroup,
} from '../types/ibuBersalin';
import { ReportHeaderSettings } from '../types/report';
import { formatCapaianAngka } from './bblHelpers';

export function computeIbuBersalinCapaian(pelayanan: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return (pelayanan / sasaran) * 100;
}

export function groupIbuBersalinByKecamatan(
  records: IbuBersalinFacilityRecord[]
): IbuBersalinKecamatanGroup[] {
  const map = new Map<number, IbuBersalinFacilityRecord[]>();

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
      const totalNormal = facilities.reduce((s, f) => s + f.persalinanNormal, 0);
      const totalKomplikasi = facilities.reduce((s, f) => s + f.persalinanKomplikasi, 0);
      const totalPelayanan = facilities.reduce((s, f) => s + f.jumlahPelayanan, 0);
      const totalSasaran = facilities.reduce((s, f) => s + f.sasaranIbuBersalin, 0);
      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalNormal,
        totalKomplikasi,
        totalPelayanan,
        totalSasaran,
        capaianPersen: computeIbuBersalinCapaian(totalPelayanan, totalSasaran),
      };
    });
}

export function computeIbuBersalinSummaryStats(records: IbuBersalinFacilityRecord[]) {
  const kecamatanGroups = groupIbuBersalinByKecamatan(records);
  const totalNormal = records.reduce((s, r) => s + r.persalinanNormal, 0);
  const totalKomplikasi = records.reduce((s, r) => s + r.persalinanKomplikasi, 0);
  const totalPelayanan = records.reduce((s, r) => s + r.jumlahPelayanan, 0);
  const totalSasaran = records.reduce((s, r) => s + r.sasaranIbuBersalin, 0);
  const capaianPersen = computeIbuBersalinCapaian(totalPelayanan, totalSasaran);
  const fasyankesCapai100 = records.filter(
    (r) => r.sasaranIbuBersalin > 0 && r.jumlahPelayanan >= r.sasaranIbuBersalin
  ).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalNormal,
    totalKomplikasi,
    totalPelayanan,
    totalSasaran,
    capaianPersen,
    fasyankesCapai100,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportIbuBersalinFormatToCsv(
  format: IbuBersalinFormatId,
  records: IbuBersalinFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeIbuBersalinSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'ib_pembilang') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang IKK 1.b.4 (Pelayanan Ibu Bersalin)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Persalinan Normal',
      'Persalinan Komplikasi',
      'Jumlah',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.persalinanNormal,
          f.persalinanKomplikasi,
          f.jumlahPelayanan,
        ]);
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalNormal,
      stats.totalKomplikasi,
      stats.totalPelayanan,
    ]);
  } else {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Penyebut IKK 1.b.4 (Sasaran Ibu Bersalin)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Jumlah Sasaran Ibu Bersalin',
      'Capaian Pelayanan (%)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const capaian = computeIbuBersalinCapaian(f.jumlahPelayanan, f.sasaranIbuBersalin);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.sasaranIbuBersalin,
          formatCapaianAngka(capaian),
          f.ket || '',
        ]);
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalSasaran,
      formatCapaianAngka(stats.capaianPersen),
      '',
    ]);
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const label = format === 'ib_pembilang' ? 'Pembilang' : 'Penyebut';
  link.download = `Laporan_Ibu_Bersalin_IKK_1b4_${label}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
