export interface SimpleIkkRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  pembilang: number;
  penyebut: number;
  /** Optional explicit percentage display from official report when different from exact formula */
  capaianOverride?: number;
  ket?: string;
}

export interface SimpleIkkKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: SimpleIkkRecord[];
  totalPembilang: number;
  totalPenyebut: number;
  capaianPersen: number;
}

export interface SimpleIkkPeriod {
  id: string;
  tahun: number;
  label: string;
  records: SimpleIkkRecord[];
  updatedAt: string;
}

export type SimpleIkkCapaianFormat = 'fixed2' | 'round0';

export interface SimpleIkkConfig {
  moduleId: 'kematianibu' | 'ibuhamil' | 'usia60';
  ikkCode: string;
  shortLabel: string;
  backupPrefix: string;
  boxLine2: string;
  titleLines: string[];
  hasDiPrefix: boolean;
  col3Header: string;
  col4Header: string;
  col5Header: string;
  col6Header: string;
  pembilangShortLabel: string;
  penyebutShortLabel: string;
  capaianShortLabel: string;
  capaianFormat: SimpleIkkCapaianFormat;
  footerCapaianOverride?: number;
  summaryCard1Title: string;
  summaryCard2Title: string;
  summaryCard3Title: string;
  summaryCard4Title: string;
  summaryCard4Subtitle: string;
  summaryTableTitle: string;
  summaryTableSubtitle: string;
  sortDescendingInSummary: boolean;
  /** True for indicators where lower percentage is better (e.g. Kematian Ibu) */
  lowerIsBetter?: boolean;
}
