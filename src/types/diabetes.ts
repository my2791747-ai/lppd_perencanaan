export type DmFormatId = 'dm_format1' | 'dm_format2';

export interface DmFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  pemeriksaanKlinis: number;
  pemeriksaanPenunjang: number;
  terapiNonFarmakologi: number;
  terapiFarmakologi: number;
  jumlahFasyankes: number;
  pendudukUsia15: number;
  estimasiDm: number;
  /** When true (e.g. Bojonegara in Format 2), Format 2 merges col (4) and (5) across the whole Kecamatan */
  mergeFormat2Kecamatan?: boolean;
  ket?: string;
}

export interface DmPeriod {
  id: string;
  tahun: number;
  label: string;
  records: DmFacilityRecord[];
  updatedAt: string;
}

export interface DmKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: DmFacilityRecord[];
  totalKlinis: number;
  totalPenunjang: number;
  totalNonFarmakologi: number;
  totalFarmakologi: number;
  totalFasyankes: number;
  totalPenduduk15: number;
  totalEstimasiDm: number;
  mergeFormat2: boolean;
}
