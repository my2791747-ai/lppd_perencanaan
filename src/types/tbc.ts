export type TbcFormatId = 'tbc_format1' | 'tbc_format2' | 'tbc_format3';

export interface TbcFacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  /** Optional sub-group label for splitting subtotal cells within same Kecamatan (e.g. Kragilan -> PKM Kragilan vs PKM Pematang) */
  subGroup?: string;
  fasyankes: string;
  pemeriksaanKlinis: number;
  pemeriksaanPenunjang: number;
  edukasi: number;
  /** Default: klinis + penunjang + edukasi */
  jumlahFasyankes: number;
  /** Format 2: Perkiraan orang terduga TBC (summed per sub-group/kecamatan) */
  perkiraanTerduga: number;
  ket?: string;
}

export interface TbcPatientRecord {
  id: string;
  nomor: number;
  nama: string;
  fasyankes: string;
  kecamatan: string;
  statusTerlayani: string;
  jenisPelayanan: string;
  ket?: string;
}

export interface TbcSubGroup {
  key: string;
  subGroupLabel?: string;
  facilities: TbcFacilityRecord[];
  totalKlinis: number;
  totalPenunjang: number;
  totalEdukasi: number;
  totalFasyankes: number;
  totalPerkiraan: number;
}

export interface TbcKecamatanNameGroup {
  kecamatan: string;
  rowCount: number;
  subGroups: TbcSubGroup[];
}

export interface TbcNoGroup {
  kecamatanNo: number;
  rowCount: number;
  kecamatanGroups: TbcKecamatanNameGroup[];
}

export interface TbcPeriod {
  id: string;
  tahun: number;
  label: string;
  records: TbcFacilityRecord[];
  patients: TbcPatientRecord[];
  updatedAt: string;
}
