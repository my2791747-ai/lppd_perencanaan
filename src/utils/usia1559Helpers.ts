import { ReportHeaderSettings } from '../types/report';
import {
  Usia1559FacilityRecord,
  Usia1559KecamatanGroup,
  Usia1559SubGroup,
} from '../types/usia1559';
import { formatCapaianAngka } from './bblHelpers';

export function computeUsia1559Capaian(dilayani: number, sasaran: number): number {
  if (sasaran <= 0) return 0;
  return (dilayani / sasaran) * 100;
}

export function groupUsia1559ByKecamatan(
  records: Usia1559FacilityRecord[]
): Usia1559KecamatanGroup[] {
  const kecMap = new Map<number, Usia1559FacilityRecord[]>();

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
      const subMap = new Map<string, Usia1559FacilityRecord[]>();

      for (const r of kecRows) {
        const sgKey = (r.subGroup || r.kecamatan).trim();
        if (!subMap.has(sgKey)) {
          subOrder.push(sgKey);
          subMap.set(sgKey, [r]);
        } else {
          subMap.get(sgKey)!.push(r);
        }
      }

      const subGroups: Usia1559SubGroup[] = subOrder.map((sgKey) => {
        const facilities = subMap.get(sgKey) || [];
        const totalDilayani = facilities.reduce((s, f) => s + f.jumlahFasyankes, 0);
        const totalSasaran = facilities.reduce((s, f) => s + f.sasaranUsia1559, 0);
        const rawNum = computeUsia1559Capaian(totalDilayani, totalSasaran);
        const explicitDisplay = facilities.find((f) => f.capaianDisplay)?.capaianDisplay;

        let capaianNumeric = rawNum;
        if (explicitDisplay) {
          const parsed = Number(explicitDisplay.replace(',', '.'));
          if (!Number.isNaN(parsed)) {
            capaianNumeric = parsed;
          }
        }

        return {
          subGroup: sgKey,
          facilities,
          totalDilayani,
          totalSasaran,
          capaianDisplay: explicitDisplay || formatCapaianAngka(rawNum).replace(',', '.'),
          capaianNumeric,
        };
      });

      const totalDilayani = subGroups.reduce((s, sg) => s + sg.totalDilayani, 0);
      const totalSasaran = subGroups.reduce((s, sg) => s + sg.totalSasaran, 0);

      return {
        kecamatanNo,
        kecamatan: kecRows[0]?.kecamatan || '',
        subGroups,
        totalRows: kecRows.length,
        totalDilayani,
        totalSasaran,
        capaianNumeric: computeUsia1559Capaian(totalDilayani, totalSasaran),
      };
    });
}

export function computeUsia1559SummaryStats(records: Usia1559FacilityRecord[]) {
  const kecamatanGroups = groupUsia1559ByKecamatan(records);
  const allSubGroups = kecamatanGroups.flatMap((g) => g.subGroups);
  const totalDilayani = records.reduce((s, r) => s + r.jumlahFasyankes, 0);
  const totalSasaran = records.reduce((s, r) => s + r.sasaranUsia1559, 0);
  const capaianPersen = computeUsia1559Capaian(totalDilayani, totalSasaran);
  const subGroup100 = allSubGroups.filter((sg) => sg.capaianNumeric >= 100).length;

  return {
    kecamatanGroups,
    allSubGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    jumlahSubGroup: allSubGroups.length,
    totalDilayani,
    totalSasaran,
    capaianPersen,
    subGroup100,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportUsia1559ToCsv(
  records: Usia1559FacilityRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeUsia1559SummaryStats(records);
  const rows: (string | number)[][] = [];

  rows.push([
    header.namaDinas,
    header.kabupatenHeader,
    `TAHUN ${tahun}`,
    'Format Data Pendukung Pembilang / Penyebut IKK 1.b.8 (Usia 15-59 Tahun)',
  ]);
  rows.push([
    'No',
    'Kecamatan',
    'Rumah Sakit / Puskesmas',
    'Jumlah (Fasyankes)',
    'Jumlah (Kecamatan)',
    'Jumlah Orang Usia 15-59 tahun',
    'Capaian (%)',
    'Ket',
  ]);

  stats.kecamatanGroups.forEach((kg) => {
    let firstInKec = true;
    kg.subGroups.forEach((sg) => {
      sg.facilities.forEach((f, idx) => {
        const isFirstInSub = idx === 0;
        rows.push([
          firstInKec ? kg.kecamatanNo : '',
          firstInKec ? kg.kecamatan : '',
          f.fasyankes,
          f.jumlahFasyankes,
          isFirstInSub ? sg.totalDilayani : '',
          isFirstInSub ? sg.totalSasaran : '',
          isFirstInSub ? sg.capaianDisplay : '',
          f.ket || '',
        ]);
        firstInKec = false;
      });
    });
  });

  rows.push([
    '',
    'Jumlah',
    '',
    stats.totalDilayani,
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
  link.download = `Laporan_Usia_15_59_IKK_1b8_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
