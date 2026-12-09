import { FacilityRecord, KecamatanGroup, ReportFormatId, ReportHeaderSettings } from '../types/report';

export function groupRecordsByKecamatan(records: FacilityRecord[]): KecamatanGroup[] {
  const map = new Map<string, KecamatanGroup>();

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
        totalEdukasi: rec.edukasi,
        totalSkrining: rec.skrining,
        totalTerlayani: rec.jumlahTerlayani,
        totalResiko: rec.jumlahResiko,
        proporsiPersen: 0,
      });
    } else {
      existing.facilities.push(rec);
      existing.totalEdukasi += rec.edukasi;
      existing.totalSkrining += rec.skrining;
      existing.totalTerlayani += rec.jumlahTerlayani;
      existing.totalResiko += rec.jumlahResiko;
    }
  }

  const groups = Array.from(map.values()).sort((a, b) => a.kecamatanNo - b.kecamatanNo);
  for (const g of groups) {
    g.proporsiPersen = g.totalResiko > 0 ? Math.min(100, (g.totalTerlayani / g.totalResiko) * 100) : 0;
  }
  return groups;
}

export function formatAngkaLaporan(val: number): string {
  return String(Math.round(val));
}

export function formatAngkaDashboard(val: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(val));
}

export function formatPersen(val: number): string {
  if (Number.isInteger(val)) return `${val}%`;
  const rounded = Math.round(val * 10) / 10;
  return `${String(rounded).replace('.', ',')}%`;
}

export function computeSummaryStats(records: FacilityRecord[]) {
  const groups = groupRecordsByKecamatan(records);
  const totalEdukasi = records.reduce((s, r) => s + r.edukasi, 0);
  const totalSkrining = records.reduce((s, r) => s + r.skrining, 0);
  const totalTerlayani = records.reduce((s, r) => s + r.jumlahTerlayani, 0);
  const totalResiko = records.reduce((s, r) => s + r.jumlahResiko, 0);
  const proporsiTotal = totalResiko > 0 ? Math.min(100, (totalTerlayani / totalResiko) * 100) : 0;
  const fasyankesKT = records.filter((r) => r.layananKT).length;
  const fasyankesPDP = records.filter((r) => r.layananPDP).length;
  const fasyankesBelumPDP = records.filter((r) => !r.layananPDP).length;

  return {
    groups,
    jumlahKecamatan: groups.length,
    jumlahFasyankes: records.length,
    totalEdukasi,
    totalSkrining,
    totalTerlayani,
    totalResiko,
    proporsiTotal,
    fasyankesKT,
    fasyankesPDP,
    fasyankesBelumPDP,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportFormatToCsv(
  format: ReportFormatId,
  records: FacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const groups = groupRecordsByKecamatan(records);
  const stats = computeSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'format1') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Data Pendukung Pembilang IKK 1.b.14']);
    rows.push(['No', 'Kecamatan', 'Fasyankes', 'Edukasi Perilaku Beresiko', 'Skrining', 'Jumlah (Fasyankes)', 'Jumlah (Kecamatan)', 'Ket']);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          f.edukasi,
          f.skrining,
          f.jumlahTerlayani,
          idx === 0 ? g.totalTerlayani : '',
          f.ketFormat1 || '',
        ]);
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalEdukasi, stats.totalSkrining, stats.totalTerlayani, stats.totalTerlayani, '']);
  } else if (format === 'format2') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Sumber Data Pendukung IKK 1.b.14']);
    rows.push(['No', 'Kecamatan', 'Fasyankes', 'Jumlah Orang Dengan Resiko Terinfeksi HIV', 'Ket']);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          idx === 0 ? g.totalResiko : '',
          f.ketFormat1 || '',
        ]);
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalResiko, '']);
  } else if (format === 'format3') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Proporsi Orang Dengan Resiko Terinfeksi HIV yang Terlayani']);
    rows.push(['No', 'Kecamatan', 'Rumah Sakit / Puskesmas', 'Jumlah Orang dengan Resiko HIV', 'Jumlah Orang dengan Resiko HIV yang terlayani', 'Proporsi Orang yang Terlayani', 'Ket']);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          idx === 0 ? g.totalResiko : '',
          idx === 0 ? g.totalTerlayani : '',
          idx === 0 ? formatPersen(g.proporsiPersen) : '',
          f.ketFormat1 || '',
        ]);
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalResiko, stats.totalTerlayani, formatPersen(stats.proporsiTotal), '']);
  } else {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Rincian Orang Dengan Resiko Terinfeksi HIV yang Terlayani']);
    rows.push(['No', 'Kecamatan', 'Rumah Sakit / Puskesmas', 'Kelompok Resiko', 'Sudah Terlayani / Belum', 'Jenis Pelayanan', 'Ket']);
    groups.forEach((g) => {
      g.facilities.forEach((f, idx) => {
        const services: string[] = [];
        if (f.layananKT) services.push('1. Konseling & Testing (KT)');
        if (f.layananPDP) services.push('2. Perawatan, Dukungan, dan Pengobatan (PDP)');
        rows.push([
          idx === 0 ? g.kecamatanNo : '',
          idx === 0 ? g.kecamatan : '',
          f.fasyankes,
          f.kelompokResiko.join('; '),
          f.statusPelayanan,
          services.join('; '),
          f.ketFormat4 || '',
        ]);
      });
    });
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_HIV_IKK_1b14_${format}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
