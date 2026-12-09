export type BalitaFormatId = 'balita_rekap' | 'balita_rincian';

export interface BalitaFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  dilayani12_23: number;
  dilayani24_35: number;
  dilayani36_59: number;
  sasaran12_23: number;
  sasaran24_35: number;
  sasaran36_59: number;
  ket?: string;
}

export interface BalitaKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: BalitaFacilityRecord[];
  totalDilayani12_23: number;
  totalDilayani24_35: number;
  totalDilayani36_59: number;
  totalDilayani: number;
  totalSasaran12_23: number;
  totalSasaran24_35: number;
  totalSasaran36_59: number;
  totalSasaran: number;
  capaianPersen: number;
}

export interface BalitaPeriod {
  id: string;
  tahun: number;
  label: string;
  records: BalitaFacilityRecord[];
  updatedAt: string;
}
