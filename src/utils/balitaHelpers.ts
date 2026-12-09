import { BalitaFacilityRecord, BalitaFormatId, BalitaKecamatanGroup } from '../types/balita';
import { ReportHeaderSettings } from '../types/report';
import { formatCapaianAngka } from './bblHelpers';

export function getBalitaDilayaniTotal(r: BalitaFacilityRecord): number {
  return r.dilayani12_23 + r.dilayani24_35 + r.dilayani36_59;
}

export function getBalitaSasaranTotal(r: BalitaFacilityRecord): number {
  return r.sasaran12_23 + r.sasaran24_35 + r.sasaran36_59;
}

export function computeBalitaCapaian(dilayani: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return (dilayani / sasaran) * 100;
}

export function groupBalitaByKecamatan(records: BalitaFacilityRecord[]): BalitaKecamatanGroup[] {
  const map = new Map<number, BalitaFacilityRecord[]>();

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
      const totalDilayani12_23 = facilities.reduce((s, f) => s + f.dilayani12_23, 0);
      const totalDilayani24_35 = facilities.reduce((s, f) => s + f.dilayani24_35, 0);
      const totalDilayani36_59 = facilities.reduce((s, f) => s + f.dilayani36_59, 0);
      const totalDilayani = totalDilayani12_23 + totalDilayani24_35 + totalDilayani36_59;

      const totalSasaran12_23 = facilities.reduce((s, f) => s + f.sasaran12_23, 0);
      const totalSasaran24_35 = facilities.reduce((s, f) => s + f.sasaran24_35, 0);
      const totalSasaran36_59 = facilities.reduce((s, f) => s + f.sasaran36_59, 0);
      const totalSasaran = totalSasaran12_23 + totalSasaran24_35 + totalSasaran36_59;

      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalDilayani12_23,
        totalDilayani24_35,
        totalDilayani36_59,
        totalDilayani,
        totalSasaran12_23,
        totalSasaran24_35,
        totalSasaran36_59,
        totalSasaran,
        capaianPersen: computeBalitaCapaian(totalDilayani, totalSasaran),
      };
    });
}

export function computeBalitaSummaryStats(records: BalitaFacilityRecord[]) {
  const kecamatanGroups = groupBalitaByKecamatan(records);
  const totalDilayani12_23 = records.reduce((s, r) => s + r.dilayani12_23, 0);
  const totalDilayani24_35 = records.reduce((s, r) => s + r.dilayani24_35, 0);
  const totalDilayani36_59 = records.reduce((s, r) => s + r.dilayani36_59, 0);
  const totalDilayani = totalDilayani12_23 + totalDilayani24_35 + totalDilayani36_59;

  const totalSasaran12_23 = records.reduce((s, r) => s + r.sasaran12_23, 0);
  const totalSasaran24_35 = records.reduce((s, r) => s + r.sasaran24_35, 0);
  const totalSasaran36_59 = records.reduce((s, r) => s + r.sasaran36_59, 0);
  const totalSasaran = totalSasaran12_23 + totalSasaran24_35 + totalSasaran36_59;

  const capaianPersen = computeBalitaCapaian(totalDilayani, totalSasaran);
  const fasyankes100 = records.filter((r) => {
    const sas = getBalitaSasaranTotal(r);
    return sas > 0 && getBalitaDilayaniTotal(r) >= sas;
  }).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalDilayani12_23,
    totalDilayani24_35,
    totalDilayani36_59,
    totalDilayani,
    totalSasaran12_23,
    totalSasaran24_35,
    totalSasaran36_59,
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

export function exportBalitaToCsv(
  format: BalitaFormatId,
  records: BalitaFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeBalitaSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'balita_rekap') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang / Penyebut IKK 1.b.6 (Pelayanan Kesehatan Balita)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Jumlah Balita Mendapatkan Pelayanan Kesehatan Sesuai Standar',
      'Jumlah Sasaran Balita',
      'Capaian (%)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const dil = getBalitaDilayaniTotal(f);
        const sas = getBalitaSasaranTotal(f);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          dil,
          sas,
          formatCapaianAngka(computeBalitaCapaian(dil, sas)),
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
      'Format Rincian Data Pembilang / Penyebut IKK 1.b.6 (Pelayanan Kesehatan Balita)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Rumah Sakit / Puskesmas',
      'Dilayani Usia 12-23 Bulan',
      'Dilayani Usia 24-35 Bulan',
      'Dilayani Usia 36-59 Bulan',
      'Total Dilayani',
      'Sasaran Usia 12-23 Bulan',
      'Sasaran Usia 24-35 Bulan',
      'Sasaran Usia 36-59 Bulan',
      'Total Sasaran',
      'Capaian (%)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const dil = getBalitaDilayaniTotal(f);
        const sas = getBalitaSasaranTotal(f);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.dilayani12_23,
          f.dilayani24_35,
          f.dilayani36_59,
          dil,
          f.sasaran12_23,
          f.sasaran24_35,
          f.sasaran36_59,
          sas,
          formatCapaianAngka(computeBalitaCapaian(dil, sas)),
          f.ket || '',
        ]);
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalDilayani12_23,
      stats.totalDilayani24_35,
      stats.totalDilayani36_59,
      stats.totalDilayani,
      stats.totalSasaran12_23,
      stats.totalSasaran24_35,
      stats.totalSasaran36_59,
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
  link.download = `Laporan_Pelayanan_Balita_${format === 'balita_rekap' ? 'Rekap' : 'Rincian'}_IKK_1b6_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
