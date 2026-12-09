import {
  HipertensiFacilityRecord,
  HipertensiFormatId,
  HipertensiKecamatanGroup,
  HipertensiSubGroup,
} from '../types/hipertensi';
import { ReportHeaderSettings } from '../types/report';

export function groupHipertensiByKecamatan(
  records: HipertensiFacilityRecord[]
): HipertensiKecamatanGroup[] {
  const kecMap = new Map<number, HipertensiFacilityRecord[]>();

  for (const rec of records) {
    const existing = kecMap.get(rec.kecamatanNo);
    if (existing) {
      existing.push(rec);
    } else {
      kecMap.set(rec.kecamatanNo, [rec]);
    }
  }

  return Array.from(kecMap.keys())
    .sort((a, b) => a - b)
    .map((kecamatanNo) => {
      const kecRows = kecMap.get(kecamatanNo) || [];
      const subOrder: string[] = [];
      const subMap = new Map<string, HipertensiFacilityRecord[]>();

      for (const r of kecRows) {
        const sgKey = (r.subGroup || r.kecamatan).trim();
        if (!subMap.has(sgKey)) {
          subOrder.push(sgKey);
          subMap.set(sgKey, [r]);
        } else {
          subMap.get(sgKey)!.push(r);
        }
      }

      const subGroups: HipertensiSubGroup[] = subOrder.map((sgKey) => {
        const facilities = subMap.get(sgKey) || [];
        return {
          subGroup: sgKey,
          facilities,
          totalFasyankes: facilities.reduce((s, f) => s + f.jumlahFasyankes, 0),
          totalPenduduk15: facilities.reduce((s, f) => s + f.pendudukUsia15, 0),
          totalEstimasiHt: facilities.reduce((s, f) => s + f.estimasiHipertensi, 0),
        };
      });

      return {
        kecamatanNo,
        kecamatan: kecRows[0]?.kecamatan || '',
        subGroups,
        totalRows: kecRows.length,
        totalTekananDarah: kecRows.reduce((s, r) => s + r.pengukuranTekananDarah, 0),
        totalEdukasi: kecRows.reduce((s, r) => s + r.edukasiNonFarmakologi, 0),
        totalFarmakologi: kecRows.reduce((s, r) => s + r.pelayananFarmakologi, 0),
        totalKonseling: kecRows.reduce((s, r) => s + r.konselingKepatuhan, 0),
        totalFasyankes: kecRows.reduce((s, r) => s + r.jumlahFasyankes, 0),
        totalPenduduk15: kecRows.reduce((s, r) => s + r.pendudukUsia15, 0),
        totalEstimasiHt: kecRows.reduce((s, r) => s + r.estimasiHipertensi, 0),
      };
    });
}

export function computeHipertensiSummaryStats(records: HipertensiFacilityRecord[]) {
  const kecamatanGroups = groupHipertensiByKecamatan(records);
  const totalTekananDarah = records.reduce((s, r) => s + r.pengukuranTekananDarah, 0);
  const totalEdukasi = records.reduce((s, r) => s + r.edukasiNonFarmakologi, 0);
  const totalFarmakologi = records.reduce((s, r) => s + r.pelayananFarmakologi, 0);
  const totalKonseling = records.reduce((s, r) => s + r.konselingKepatuhan, 0);
  const totalFasyankes = records.reduce((s, r) => s + r.jumlahFasyankes, 0);
  const totalPenduduk15 = records.reduce((s, r) => s + r.pendudukUsia15, 0);
  const totalEstimasiHt = records.reduce((s, r) => s + r.estimasiHipertensi, 0);
  const cakupanPersen =
    totalEstimasiHt > 0 ? (totalFasyankes / totalEstimasiHt) * 100 : 0;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalTekananDarah,
    totalEdukasi,
    totalFarmakologi,
    totalKonseling,
    totalFasyankes,
    totalPenduduk15,
    totalEstimasiHt,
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

export function exportHipertensiToCsv(
  format: HipertensiFormatId,
  records: HipertensiFacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeHipertensiSummaryStats(records);
  const rows: (string | number)[][] = [];

  if (format === 'ht_pembilang') {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Pembilang IKK 1.b.10 (Hipertensi)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Pengukuran Tekanan Darah',
      'Pelayanan Edukasi Non Farmakologi',
      'Pelayanan Farmakologi',
      'Konseling Kepatuhan Terapi Non Farmakologi',
      'Jumlah (Fasyankes)',
      'Jumlah (Kecamatan)',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      let firstKec = true;
      kg.subGroups.forEach((sg) => {
        sg.facilities.forEach((f, idx) => {
          rows.push([
            firstKec ? kg.kecamatanNo : '',
            firstKec ? kg.kecamatan : '',
            f.fasyankes,
            f.pengukuranTekananDarah,
            f.edukasiNonFarmakologi,
            f.pelayananFarmakologi,
            f.konselingKepatuhan,
            f.jumlahFasyankes,
            idx === 0 ? sg.totalFasyankes : '',
            f.ket || '',
          ]);
          firstKec = false;
        });
      });
    });

    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalTekananDarah,
      stats.totalEdukasi,
      stats.totalFarmakologi,
      stats.totalKonseling,
      stats.totalFasyankes,
      stats.totalFasyankes,
      '',
    ]);
  } else {
    rows.push([
      header.namaDinas,
      header.kabupatenHeader,
      `TAHUN ${tahun}`,
      'Format Data Pendukung Penyebut IKK 1.b.8 (Estimasi Penderita Hipertensi)',
    ]);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Jumlah Penduduk Usia >= 15 Tahun',
      'Estimasi Jumlah Penderita Hipertensi',
      'Ket',
    ]);

    stats.kecamatanGroups.forEach((kg) => {
      let firstKec = true;
      kg.subGroups.forEach((sg) => {
        sg.facilities.forEach((f, idx) => {
          rows.push([
            firstKec ? kg.kecamatanNo : '',
            firstKec ? kg.kecamatan : '',
            f.fasyankes,
            idx === 0 ? sg.totalPenduduk15 : '',
            idx === 0 ? sg.totalEstimasiHt : '',
            f.ket || '',
          ]);
          firstKec = false;
        });
      });
    });

    rows.push(['', 'Jumlah', '', stats.totalPenduduk15, stats.totalEstimasiHt, '']);
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_Hipertensi_${format === 'ht_pembilang' ? 'Pembilang_IKK_1b10' : 'Penyebut_IKK_1b8'}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
