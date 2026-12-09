export type HipertensiFormatId = 'ht_pembilang' | 'ht_penyebut';

export interface HipertensiFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  /** Sub-kelompok Puskesmas untuk merge kolom (9) di Format 1 dan kolom (4)-(5) di Format 2 */
  subGroup: string;
  fasyankes: string;
  pengukuranTekananDarah: number;
  edukasiNonFarmakologi: number;
  pelayananFarmakologi: number;
  konselingKepatuhan: number;
  jumlahFasyankes: number;
  pendudukUsia15: number;
  estimasiHipertensi: number;
  ket?: string;
}

export interface HipertensiSubGroup {
  subGroup: string;
  facilities: HipertensiFacilityRecord[];
  totalFasyankes: number;
  totalPenduduk15: number;
  totalEstimasiHt: number;
}

export interface HipertensiKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  subGroups: HipertensiSubGroup[];
  totalRows: number;
  totalTekananDarah: number;
  totalEdukasi: number;
  totalFarmakologi: number;
  totalKonseling: number;
  totalFasyankes: number;
  totalPenduduk15: number;
  totalEstimasiHt: number;
}

export interface HipertensiPeriod {
  id: string;
  tahun: number;
  label: string;
  records: HipertensiFacilityRecord[];
  updatedAt: string;
}
