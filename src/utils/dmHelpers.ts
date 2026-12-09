import { DmFacilityRecord, DmFormatId, DmKecamatanGroup } from '../types/diabetes';
import { ReportHeaderSettings } from '../types/report';

export function groupDmRecordsByKecamatan(records: DmFacilityRecord[]): DmKecamatanGroup[] {
  const map = new Map<string, DmKecamatanGroup>();

  const sorted = [...records].sort((a, b) => {
    if (a.kecamatanNo !== b.kecamatanNo) return a.kecamatanNo - b.kecamatanNo;
    return a.kecamatan.localeCompare(b.kecamatan, 'id');
  });

  for (const rec of sorted) {
    const key = `${rec.kecamatanNo}::${rec.kecamatan.trim().toLowerCase()}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        kecamatanNo: rec.kecamatanNo,
        kecamatan: rec.kecamatan,
        facilities: [rec],
        totalKlinis: rec.pemeriksaanKlinis,
        totalPenunjang: rec.pemeriksaanPenunjang,
        totalNonFarmakologi: rec.terapiNonFarmakologi,
        totalFarmakologi: rec.terapiFarmakologi,
        totalFasyankes: rec.jumlahFasyankes,
        totalPenduduk15: rec.pendudukUsia15,
        totalEstimasiDm: rec.estimasiDm,
        mergeFormat2: Boolean(rec.mergeFormat2Kecamatan),
      });
    } else {
      existing.facilities.push(rec);
      existing.totalKlinis += rec.pemeriksaanKlinis;
      existing.totalPenunjang += rec.pemeriksaanPenunjang;
      existing.totalNonFarmakologi += rec.terapiNonFarmakologi;
      existing.totalFarmakologi += rec.terapiFarmakologi;
      existing.totalFasyankes += rec.jumlahFasyankes;
      existing.totalPenduduk15 += rec.pendudukUsia15;
      existing.totalEstimasiDm += rec.estimasiDm;
      if (rec.mergeFormat2Kecamatan) {
        existing.mergeFormat2 = true;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.kecamatanNo - b.kecamatanNo);
}

export function computeDmSummaryStats(records: DmFacilityRecord[]) {
  const groups = groupDmRecordsByKecamatan(records);
  const totalKlinis = records.reduce((s, r) => s + r.pemeriksaanKlinis, 0);
  const totalPenunjang = records.reduce((s, r) => s + r.pemeriksaanPenunjang, 0);
  const totalNonFarmakologi = records.reduce((s, r) => s + r.terapiNonFarmakologi, 0);
  const totalFarmakologi = records.reduce((s, r) => s + r.terapiFarmakologi, 0);
  const totalFasyankes = records.reduce((s, r) => s + r.jumlahFasyankes, 0);
  const totalPenduduk15 = records.reduce((s, r) => s + r.pendudukUsia15, 0);
  const totalEstimasiDm = records.reduce((s, r) => s + r.estimasiDm, 0);
  const cakupanPersen =
    totalEstimasiDm > 0 ? Math.min(100, (totalFasyankes / totalEstimasiDm) * 100) : 0;

  return {
    groups,
    jumlahKecamatan: groups.length,
    jumlahFasyankes: records.length,
    totalKlinis,
    totalPenunjang,
    totalNonFarmakologi,
    totalFarmakologi,
    totalFasyankes,
    totalPenduduk15,
    totalEstimasiDm,
    cakupanPersen,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDmFormatToCsv(
  format: DmFormatId,
  records: DmFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const groups = groupDmRecordsByKecamatan(records);
  const stats = computeDmSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'dm_format1') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Data Pendukung Pembilang IKK 1.b.11']);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Pemeriksaan Klinis',
      'Pemeriksaan Penunjang',
      'Terapi Non Farmakologi',
      'Terapi Farmakologi',
      'Jumlah (Fasyankes)',
      'Jumlah (Kecamatan)',
      'Ket',
    ]);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          f.pemeriksaanKlinis,
          f.pemeriksaanPenunjang,
          f.terapiNonFarmakologi,
          f.terapiFarmakologi,
          f.jumlahFasyankes,
          idx === 0 ? g.totalFasyankes : '',
          f.ket || '',
        ]);
      });
    });
    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalKlinis,
      stats.totalPenunjang,
      stats.totalNonFarmakologi,
      stats.totalFarmakologi,
      stats.totalFasyankes,
      stats.totalFasyankes,
      '',
    ]);
  } else {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Data Pendukung Pembilang / Penyebut IKK 1.b.8']);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Jumlah Penduduk Usia >= 15 Tahun',
      'Estimasi Jumlah Penderita Diabetes Melitus',
      'Ket',
    ]);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        const isMerged = g.mergeFormat2 && g.facilities.length > 1;
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          isMerged ? (idx === 0 ? g.totalPenduduk15 : '') : f.pendudukUsia15,
          isMerged ? (idx === 0 ? g.totalEstimasiDm : '') : f.estimasiDm,
          f.ket || '',
        ]);
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalPenduduk15, stats.totalEstimasiDm, '']);
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_DM_${format === 'dm_format1' ? 'IKK_1b11' : 'IKK_1b8'}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
