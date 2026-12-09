import { ReportHeaderSettings } from '../types/report';
import {
  StuntingFacilityRecord,
  StuntingFormatId,
  StuntingKecamatanGroup,
} from '../types/stunting';

export function getStuntingDiukurTotal(r: StuntingFacilityRecord): number {
  return r.lakiLaki + r.perempuan;
}

export function getStuntingJumlah(r: StuntingFacilityRecord): number {
  return r.sangatPendek + r.pendek;
}

export function computeStuntingPersen(stunting: number, totalDiukur: number): number {
  if (totalDiukur <= 0) return 0;
  return (stunting / totalDiukur) * 100;
}

export function groupStuntingByKecamatan(
  records: StuntingFacilityRecord[]
): StuntingKecamatanGroup[] {
  const map = new Map<number, StuntingFacilityRecord[]>();
  for (const rec of records) {
    const arr = map.get(rec.kecamatanNo);
    if (arr) arr.push(rec);
    else map.set(rec.kecamatanNo, [rec]);
  }

  return Array.from(map.keys())
    .sort((a, b) => a - b)
    .map((kecamatanNo) => {
      const facilities = map.get(kecamatanNo) || [];
      const totalDesa = facilities.reduce((s, f) => s + f.desaKelurahan, 0);
      const totalLaki = facilities.reduce((s, f) => s + f.lakiLaki, 0);
      const totalPerempuan = facilities.reduce((s, f) => s + f.perempuan, 0);
      const totalDiukur = totalLaki + totalPerempuan;
      const totalSangatPendek = facilities.reduce((s, f) => s + f.sangatPendek, 0);
      const totalPendek = facilities.reduce((s, f) => s + f.pendek, 0);
      const totalStunting = totalSangatPendek + totalPendek;
      const totalNormal = facilities.reduce((s, f) => s + f.normal, 0);
      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalDesa,
        totalLaki,
        totalPerempuan,
        totalDiukur,
        totalSangatPendek,
        totalPendek,
        totalStunting,
        totalNormal,
        prevalensiPersen: computeStuntingPersen(totalStunting, totalDiukur),
      };
    });
}

export function computeStuntingSummaryStats(records: StuntingFacilityRecord[]) {
  const kecamatanGroups = groupStuntingByKecamatan(records);
  const totalDesa = records.reduce((s, r) => s + r.desaKelurahan, 0);
  const totalLaki = records.reduce((s, r) => s + r.lakiLaki, 0);
  const totalPerempuan = records.reduce((s, r) => s + r.perempuan, 0);
  const totalDiukur = totalLaki + totalPerempuan;
  const totalSangatPendek = records.reduce((s, r) => s + r.sangatPendek, 0);
  const totalPendek = records.reduce((s, r) => s + r.pendek, 0);
  const totalStunting = totalSangatPendek + totalPendek;
  const totalNormal = records.reduce((s, r) => s + r.normal, 0);
  const prevalensiPersen = computeStuntingPersen(totalStunting, totalDiukur);
  const fasyankesBelow5 = records.filter((r) => {
    const tot = getStuntingDiukurTotal(r);
    return tot > 0 && computeStuntingPersen(getStuntingJumlah(r), tot) < 5;
  }).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalDesa,
    totalLaki,
    totalPerempuan,
    totalDiukur,
    totalSangatPendek,
    totalPendek,
    totalStunting,
    totalNormal,
    prevalensiPersen,
    fasyankesBelow5,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportStuntingToCsv(
  format: StuntingFormatId,
  records: StuntingFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeStuntingSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'stunting_rekap') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang dan Penyebut IKK 1.b.2 (Prevalensi Stunting)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Puskesmas',
      'Jumlah Balita 0-59 Bulan PB/TB < -2 SD',
      'Jumlah Balita 0-59 Bulan Diukur PB/TB',
      'Capaian Prevalensi Stunting (%)',
      'Ket',
    ]);
    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const diukur = getStuntingDiukurTotal(f);
        const stunting = getStuntingJumlah(f);
        const persen = computeStuntingPersen(stunting, diukur);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          stunting,
          diukur,
          persen.toFixed(2),
          f.ket || '',
        ]);
      });
    });
    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalStunting,
      stats.totalDiukur,
      stats.prevalensiPersen.toFixed(2),
      '',
    ]);
  } else {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Sumber Data Pembilang dan Penyebut IKK 1.b.2 (Prevalensi Stunting)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Fasilitas Kesehatan',
      'Desa / Kelurahan',
      'Laki-laki',
      'Perempuan',
      'Total Diukur',
      'Sangat Pendek',
      'Pendek',
      'Jumlah Stunting',
      '% Stunting',
      'Normal',
      'Ket',
    ]);
    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        const diukur = getStuntingDiukurTotal(f);
        const stunting = getStuntingJumlah(f);
        const persen = computeStuntingPersen(stunting, diukur);
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.desaKelurahan,
          f.lakiLaki,
          f.perempuan,
          diukur,
          f.sangatPendek,
          f.pendek,
          stunting,
          persen.toFixed(1),
          f.normal,
          f.ket || '',
        ]);
      });
    });
    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalDesa,
      stats.totalLaki,
      stats.totalPerempuan,
      stats.totalDiukur,
      stats.totalSangatPendek,
      stats.totalPendek,
      stats.totalStunting,
      stats.prevalensiPersen.toFixed(1),
      stats.totalNormal,
      '',
    ]);
  }

  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_Stunting_IKK_1b2_${format === 'stunting_rekap' ? 'Rekap' : 'Sumber'}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
