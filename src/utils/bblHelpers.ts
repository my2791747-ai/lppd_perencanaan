import { BblFacilityRecord, BblKecamatanGroup } from '../types/bbl';
import { ReportHeaderSettings } from '../types/report';

export function computeBblCapaian(dilayani: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return (dilayani / sasaran) * 100;
}

export function formatCapaianAngka(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace('.', ',');
}

export function groupBblByKecamatan(records: BblFacilityRecord[]): BblKecamatanGroup[] {
  const map = new Map<number, BblFacilityRecord[]>();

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
      const totalDilayani = facilities.reduce((s, f) => s + f.jumlahDilayani, 0);
      const totalSasaran = facilities.reduce((s, f) => s + f.jumlahSasaran, 0);
      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalDilayani,
        totalSasaran,
        capaianPersen: computeBblCapaian(totalDilayani, totalSasaran),
      };
    });
}

export function computeBblSummaryStats(records: BblFacilityRecord[]) {
  const kecamatanGroups = groupBblByKecamatan(records);
  const totalDilayani = records.reduce((s, r) => s + r.jumlahDilayani, 0);
  const totalSasaran = records.reduce((s, r) => s + r.jumlahSasaran, 0);
  const capaianPersen = computeBblCapaian(totalDilayani, totalSasaran);
  const fasyankes100 = records.filter(
    (r) => r.jumlahSasaran > 0 && r.jumlahDilayani >= r.jumlahSasaran
  ).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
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

export function exportBblToCsv(
  records: BblFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeBblSummaryStats(records);
  const rows: (string | number)[][] = [];

  rows.push([
    header.namaDinas,
    header.kabupatenHeader,
    `TAHUN ${tahun}`,
    'Format Data Pendukung Pembilang / Penyebut IKK 1.b.5 (Bayi Baru Lahir)',
  ]);
  rows.push([
    'No',
    'Kecamatan',
    'Rumah Sakit / Puskesmas',
    'Jumlah Bayi Baru Lahir Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar',
    'Jumlah Sasaran Bayi Baru Lahir',
    'Capaian (%)',
    'Ket',
  ]);

  stats.kecamatanGroups.forEach((kg) => {
    kg.facilities.forEach((f, idx) => {
      const capaian = computeBblCapaian(f.jumlahDilayani, f.jumlahSasaran);
      rows.push([
        idx === 0 ? kg.kecamatanNo : '',
        idx === 0 ? kg.kecamatan : '',
        f.fasyankes,
        f.jumlahDilayani,
        f.jumlahSasaran,
        formatCapaianAngka(capaian),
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

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_Bayi_Baru_Lahir_IKK_1b5_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
