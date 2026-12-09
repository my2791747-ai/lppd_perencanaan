import { ReportHeaderSettings } from '../types/report';
import {
  SimpleIkkCapaianFormat,
  SimpleIkkConfig,
  SimpleIkkKecamatanGroup,
  SimpleIkkRecord,
} from '../types/simpleIkk';

export function computeSimpleCapaian(
  pembilang: number,
  penyebut: number,
  override?: number
): number {
  if (typeof override === 'number' && !Number.isNaN(override)) {
    return override;
  }
  if (penyebut <= 0) return 0;
  return (pembilang / penyebut) * 100;
}

export function formatSimpleCapaian(
  value: number,
  format: SimpleIkkCapaianFormat,
  useComma = false
): string {
  if (format === 'round0') {
    return String(Math.round(value));
  }
  const str = value.toFixed(2);
  return useComma ? str.replace('.', ',') : str;
}

export function groupSimpleIkkByKecamatan(
  records: SimpleIkkRecord[]
): SimpleIkkKecamatanGroup[] {
  const map = new Map<number, SimpleIkkRecord[]>();
  for (const rec of records) {
    const arr = map.get(rec.kecamatanNo);
    if (arr) {
      arr.push(rec);
    } else {
      map.set(rec.kecamatanNo, [rec]);
    }
  }

  return Array.from(map.keys())
    .sort((a, b) => a - b)
    .map((kecamatanNo) => {
      const facilities = map.get(kecamatanNo) || [];
      const totalPembilang = facilities.reduce((s, f) => s + f.pembilang, 0);
      const totalPenyebut = facilities.reduce((s, f) => s + f.penyebut, 0);
      return {
        kecamatanNo,
        kecamatan: facilities[0]?.kecamatan || '',
        facilities,
        totalPembilang,
        totalPenyebut,
        capaianPersen: computeSimpleCapaian(totalPembilang, totalPenyebut),
      };
    });
}

export function computeSimpleSummaryStats(
  records: SimpleIkkRecord[],
  config: SimpleIkkConfig
) {
  const kecamatanGroups = groupSimpleIkkByKecamatan(records);
  const totalPembilang = records.reduce((s, r) => s + r.pembilang, 0);
  const totalPenyebut = records.reduce((s, r) => s + r.penyebut, 0);
  const capaianPersen = computeSimpleCapaian(totalPembilang, totalPenyebut);

  const highlightCount = config.lowerIsBetter
    ? records.filter((r) => r.pembilang === 0).length
    : records.filter((r) => r.penyebut > 0 && r.pembilang >= r.penyebut).length;

  return {
    kecamatanGroups,
    jumlahKecamatan: kecamatanGroups.length,
    jumlahFasyankes: records.length,
    totalPembilang,
    totalPenyebut,
    capaianPersen,
    highlightCount,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSimpleIkkToCsv(
  records: SimpleIkkRecord[],
  tahun: number,
  header: ReportHeaderSettings,
  config: SimpleIkkConfig
) {
  const stats = computeSimpleSummaryStats(records, config);
  const rows: (string | number)[][] = [];

  rows.push([
    header.namaDinas,
    header.kabupatenHeader,
    `TAHUN ${tahun}`,
    `Format Data Pendukung ${config.boxLine2} ${config.ikkCode}`,
  ]);
  rows.push([
    'No',
    'Kecamatan',
    config.col3Header,
    config.col4Header,
    config.col5Header,
    config.col6Header,
    'Ket',
  ]);

  stats.kecamatanGroups.forEach((kg) => {
    kg.facilities.forEach((f, idx) => {
      const val = computeSimpleCapaian(f.pembilang, f.penyebut, f.capaianOverride);
      rows.push([
        idx === 0 ? kg.kecamatanNo : '',
        idx === 0 ? kg.kecamatan : '',
        f.fasyankes,
        f.pembilang,
        f.penyebut,
        formatSimpleCapaian(val, config.capaianFormat),
        f.ket || '',
      ]);
    });
  });

  rows.push([
    '',
    'Jumlah',
    '',
    stats.totalPembilang,
    stats.totalPenyebut,
    formatSimpleCapaian(stats.capaianPersen, config.capaianFormat),
    '',
  ]);

  const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_${config.backupPrefix}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
