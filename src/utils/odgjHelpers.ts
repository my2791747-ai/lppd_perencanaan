import { ReportHeaderSettings } from '../types/report';
import {
  OdgjFacilityRecord,
  OdgjFormatId,
  OdgjKecamatanGroup,
  OdgjPatientRecord,
} from '../types/odgj';

export function groupOdgjByKecamatan(records: OdgjFacilityRecord[]): OdgjKecamatanGroup[] {
  const map = new Map<number, OdgjFacilityRecord[]>();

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
      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalPemeriksaanJiwa: facilities.reduce((s, f) => s + f.pemeriksaanKesehatanJiwa, 0),
        totalTataLaksana: facilities.reduce((s, f) => s + f.tataLaksana, 0),
        totalEdukasi: facilities.reduce((s, f) => s + f.edukasi, 0),
        totalPelayananBerkelanjutan: facilities.reduce((s, f) => s + f.pelayananBerkelanjutan, 0),
        totalFasyankes: facilities.reduce((s, f) => s + f.jumlahFasyankes, 0),
        totalProyeksi: facilities.reduce((s, f) => s + f.proyeksi, 0),
      };
    });
}

export function computeOdgjSummaryStats(
  records: OdgjFacilityRecord[],
  patients: OdgjPatientRecord[] = []
) {
  const kecamatanGroups = groupOdgjByKecamatan(records);
  const totalPemeriksaanJiwa = records.reduce((s, r) => s + r.pemeriksaanKesehatanJiwa, 0);
  const totalTataLaksana = records.reduce((s, r) => s + r.tataLaksana, 0);
  const totalEdukasi = records.reduce((s, r) => s + r.edukasi, 0);
  const totalPelayananBerkelanjutan = records.reduce((s, r) => s + r.pelayananBerkelanjutan, 0);
  const totalFasyankes = records.reduce((s, r) => s + r.jumlahFasyankes, 0);
  const totalProyeksi = records.reduce((s, r) => s + r.proyeksi, 0);
  const capaianPersen = totalProyeksi > 0 ? (totalFasyankes / totalProyeksi) * 100 : 0;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    jumlahPasienRincian: patients.length,
    totalPemeriksaanJiwa,
    totalTataLaksana,
    totalEdukasi,
    totalPelayananBerkelanjutan,
    totalFasyankes,
    totalProyeksi,
    capaianPersen,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOdgjFormatToCsv(
  format: OdgjFormatId,
  records: OdgjFacilityRecord[],
  patients: OdgjPatientRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeOdgjSummaryStats(records, patients);
  const rows: (string | number)[][] = [];

  if (format === 'odgj_format1') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang IKK 1.b.11 (Pelayanan ODGJ Berat)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Pemeriksaan Kesehatan Jiwa',
      'Tata Laksana medis dan nonmedis',
      'Edukasi',
      'Pelayanan Berkelanjutan',
      'Jumlah (Fasyankes)',
      'Jumlah (Kecamatan)',
      'Ket',
    ]);
    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.pemeriksaanKesehatanJiwa,
          f.tataLaksana,
          f.edukasi,
          f.pelayananBerkelanjutan,
          f.jumlahFasyankes,
          idx === 0 ? kg.totalFasyankes : '',
          f.ket || '',
        ]);
      });
    });
    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalPemeriksaanJiwa,
      stats.totalTataLaksana,
      stats.totalEdukasi,
      stats.totalPelayananBerkelanjutan,
      stats.totalFasyankes,
      stats.totalFasyankes,
      '',
    ]);
  } else if (format === 'odgj_format2') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Penyebut IKK 1.b.12 (Proyeksi ODGJ Berat)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Jumlah Penderita ODGJ Berat Berdasarkan Proyeksi',
      'Ket',
    ]);
    stats.kecamatanGroups.forEach((kg) => {
      kg.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? kg.kecamatanNo : '',
          idx === 0 ? kg.kecamatan : '',
          f.fasyankes,
          f.proyeksi,
          f.ket || '',
        ]);
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalProyeksi, '']);
  } else {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Sumber Data Pendukung Pembilang IKK 1.b.12 (Rincian ODGJ Berat)',
    ]);
    rows.push([
      'No',
      'Nama',
      'Rumah Sakit / Puskesmas',
      'Kecamatan',
      'Sudah terlayani / Belum',
      'Jenis Pelayanan',
      'Ket',
    ]);
    [...patients]
      .sort((a, b) => a.nomor - b.nomor)
      .forEach((p) => {
        rows.push([
          p.nomor,
          p.nama,
          p.fasyankes,
          p.kecamatan,
          p.statusTerlayani,
          p.jenisPelayanan,
          p.ket || '',
        ]);
      });
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const tag =
    format === 'odgj_format1'
      ? 'Pembilang'
      : format === 'odgj_format2'
        ? 'Proyeksi_Penyebut'
        : 'Rincian_ODGJ';
  link.download = `Laporan_ODGJ_IKK_1b12_${tag}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
