export type OdgjFormatId = 'odgj_format1' | 'odgj_format2' | 'odgj_format3';

export interface OdgjFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  pemeriksaanKesehatanJiwa: number;
  tataLaksana: number;
  edukasi: number;
  pelayananBerkelanjutan: number;
  jumlahFasyankes: number;
  /** Format 2: Jumlah Penderita ODGJ Berat Berdasarkan Proyeksi (per Fasyankes, tidak di-merge) */
  proyeksi: number;
  ket?: string;
}

export interface OdgjPatientRecord {
  id: string;
  nomor: number;
  nama: string;
  fasyankes: string;
  kecamatan: string;
  statusTerlayani: string;
  jenisPelayanan: string;
  ket?: string;
}

export interface OdgjKecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: OdgjFacilityRecord[];
  totalPemeriksaanJiwa: number;
  totalTataLaksana: number;
  totalEdukasi: number;
  totalPelayananBerkelanjutan: number;
  totalFasyankes: number;
  totalProyeksi: number;
}

export interface OdgjPeriod {
  id: string;
  tahun: number;
  label: string;
  records: OdgjFacilityRecord[];
  patients: OdgjPatientRecord[];
  updatedAt: string;
}
