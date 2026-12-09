export type PendidikanDasarFormatId = 'pdd_rekap' | 'pdd_rincian';

export interface PendidikanDasarFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  diSekolah: number;
  diPanti: number;
  sasaran: number;
  ket?: string;
}

export interface PendidikanDasarKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: PendidikanDasarFacilityRecord[];
  totalDiSekolah: number;
  totalDiPanti: number;
  totalDilayani: number;
  totalSasaran: number;
  capaianPersen: number;
}

export interface PendidikanDasarPeriod {
  id: string;
  tahun: number;
  label: string;
  records: PendidikanDasarFacilityRecord[];
  updatedAt: string;
}
