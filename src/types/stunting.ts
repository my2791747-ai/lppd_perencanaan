export type StuntingFormatId = 'stunting_rekap' | 'stunting_sumber';

export interface StuntingFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  desaKelurahan: number;
  lakiLaki: number;
  perempuan: number;
  sangatPendek: number;
  pendek: number;
  normal: number;
  ket?: string;
}

export interface StuntingKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: StuntingFacilityRecord[];
  totalDesa: number;
  totalLaki: number;
  totalPerempuan: number;
  totalDiukur: number;
  totalSangatPendek: number;
  totalPendek: number;
  totalStunting: number;
  totalNormal: number;
  prevalensiPersen: number;
}

export interface StuntingPeriod {
  id: string;
  tahun: number;
  label: string;
  records: StuntingFacilityRecord[];
  updatedAt: string;
}
