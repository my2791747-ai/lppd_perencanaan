export interface Usia1559FacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  /** Sub-kelompok Puskesmas untuk merge kolom (5)-(7), mis. "Kopo" vs "Nyompok", "Kragilan" vs "Pematang" */
  subGroup: string;
  fasyankes: string;
  jumlahFasyankes: number;
  sasaranUsia1559: number;
  /** Tampilan capaian (%) sesuai dokumen resmi jika berbeda dari rasio langsung */
  capaianDisplay?: string;
  ket?: string;
}

export interface Usia1559SubGroup {
  subGroup: string;
  facilities: Usia1559FacilityRecord[];
  totalDilayani: number;
  totalSasaran: number;
  capaianDisplay: string;
  capaianNumeric: number;
}

export interface Usia1559KecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  subGroups: Usia1559SubGroup[];
  totalRows: number;
  totalDilayani: number;
  totalSasaran: number;
  capaianNumeric: number;
}

export interface Usia1559Period {
  id: string;
  tahun: number;
  label: string;
  records: Usia1559FacilityRecord[];
  updatedAt: string;
}
