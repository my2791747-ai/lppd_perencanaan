export type ReportFormatId = 'format1' | 'format2' | 'format3' | 'format4';

export type RiskGroup =
  | 'Ibu Hamil'
  | 'Pasien TBC'
  | 'Pasien IMS'
  | 'LSL'
  | 'Waria/Transgender'
  | 'WPS'
  | 'Penasun'
  | 'WBP';

export const DEFAULT_RISK_GROUPS: RiskGroup[] = [
  'Ibu Hamil',
  'Pasien TBC',
  'Pasien IMS',
  'LSL',
  'Waria/Transgender',
  'WPS',
];

export const ALL_RISK_GROUPS: RiskGroup[] = [
  'Ibu Hamil',
  'Pasien TBC',
  'Pasien IMS',
  'LSL',
  'Waria/Transgender',
  'WPS',
  'Penasun',
  'WBP',
];

export type ServiceStatus = 'Sudah Terlayani' | 'Belum Terlayani' | 'Sebagian Terlayani';

export interface FacilityRecord {
  id: string;
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  edukasi: number;
  skrining: number;
  jumlahTerlayani: number;
  jumlahResiko: number;
  kelompokResiko: RiskGroup[];
  statusPelayanan: ServiceStatus;
  layananKT: boolean;
  layananPDP: boolean;
  ketFormat1?: string;
  ketFormat4?: string;
}

export interface ReportHeaderSettings {
  pemerintahDaerah: string;
  namaDinas: string;
  alamatBaris1: string;
  alamatBaris2: string;
  email: string;
  kabupatenHeader: string;
  kodeIkk: string;
  tanggalSurat: string;
  kotaSurat: string;
  jabatanBaris1: string;
  jabatanBaris2: string;
  namaPejabat: string;
  pangkatGolongan: string;
  nip: string;
  customLogoDataUrl?: string;
}

export interface ReportPeriod {
  id: string;
  tahun: number;
  label: string;
  records: FacilityRecord[];
  updatedAt: string;
}

export interface KecamatanGroup {
  kecamatanNo: number;
  kecamatan: string;
  facilities: FacilityRecord[];
  totalEdukasi: number;
  totalSkrining: number;
  totalTerlayani: number;
  totalResiko: number;
  proporsiPersen: number;
}
