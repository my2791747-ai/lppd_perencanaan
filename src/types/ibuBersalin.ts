export type IbuBersalinFormatId = 'ib_pembilang' | 'ib_penyebut';

export interface IbuBersalinFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  persalinanNormal: number;
  persalinanKomplikasi: number;
  jumlahPelayanan: number;
  sasaranIbuBersalin: number;
  ket?: string;
}

export interface IbuBersalinKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: IbuBersalinFacilityRecord[];
  totalNormal: number;
  totalKomplikasi: number;
  totalPelayanan: number;
  totalSasaran: number;
  capaianPersen: number;
}

export interface IbuBersalinPeriod {
  id: string;
  tahun: number;
  label: string;
  records: IbuBersalinFacilityRecord[];
  updatedAt: string;
}
