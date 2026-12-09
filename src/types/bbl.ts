export interface BblFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  jumlahDilayani: number;
  jumlahSasaran: number;
  ket?: string;
}

export interface BblKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: BblFacilityRecord[];
  totalDilayani: number;
  totalSasaran: number;
  capaianPersen: number;
}

export interface BblPeriod {
  id: string;
  tahun: number;
  label: string;
  records: BblFacilityRecord[];
  updatedAt: string;
}
