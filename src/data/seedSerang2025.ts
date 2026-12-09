import { DEFAULT_RISK_GROUPS, FacilityRecord, ReportHeaderSettings, ReportPeriod } from '../types/report';

export const DEFAULT_HEADER_SETTINGS: ReportHeaderSettings = {
  pemerintahDaerah: 'PEMERINTAH KABUPATEN SERANG',
  namaDinas: 'DINAS KESEHATAN',
  alamatBaris1: 'Kawasan Pusat Pemerintahan Kabupaten Serang',
  alamatBaris2: 'Jl. Raya Jakarta-Serang, Kaserangan, Kecamatan Ciruas – Serang',
  email: 'dinkes@serangkab.go.id',
  kabupatenHeader: 'KABUPATEN SERANG',
  kodeIkk: 'IKK 1.b.14',
  kotaSurat: 'Serang',
  tanggalSurat: '9 Maret 2026',
  jabatanBaris1: 'Kepala Dinas Kesehatan',
  jabatanBaris2: 'Kabupaten Serang',
  namaPejabat: 'dr. H. Efrizal',
  pangkatGolongan: 'Pembina / IV a',
  nip: '19710404 200312 1 004',
};

interface SeedRow {
  no: number;
  kec: string;
  fas: string;
  val: number;
  pdp: boolean;
}

const RAW_SERANG_2025: SeedRow[] = [
  { no: 1, kec: 'Cinangka', fas: 'Cinangka', val: 1474, pdp: true },
  { no: 2, kec: 'Padarincang', fas: 'Padarincang', val: 1447, pdp: true },
  { no: 3, kec: 'Ciomas', fas: 'Ciomas', val: 1256, pdp: true },
  { no: 4, kec: 'Pabuaran', fas: 'Pabuaran', val: 1168, pdp: true },
  { no: 5, kec: 'Gunungsari', fas: 'Gunungsari', val: 427, pdp: false },
  { no: 6, kec: 'Baros', fas: 'Baros', val: 1310, pdp: false },
  { no: 6, kec: 'Baros', fas: 'RS Otika Medika', val: 242, pdp: false },
  { no: 7, kec: 'Petir', fas: 'Petir', val: 1552, pdp: true },
  { no: 7, kec: 'Petir', fas: 'RS Ar-Rahmah Medika', val: 2, pdp: false },
  { no: 8, kec: 'Tunjungteja', fas: 'Tunjungteja', val: 844, pdp: false },
  { no: 9, kec: 'Cikeusal', fas: 'Cikeusal', val: 1190, pdp: false },
  { no: 10, kec: 'Pamarayan', fas: 'Pamarayan', val: 1384, pdp: true },
  { no: 11, kec: 'Bandung', fas: 'Bandung', val: 899, pdp: false },
  { no: 12, kec: 'Jawilan', fas: 'Jawilan', val: 1638, pdp: true },
  { no: 13, kec: 'Kopo', fas: 'Kopo', val: 631, pdp: true },
  { no: 13, kec: 'Kopo', fas: 'Nyompok', val: 679, pdp: true },
  { no: 14, kec: 'Cikande', fas: 'Cikande', val: 3292, pdp: true },
  { no: 15, kec: 'Kibin', fas: 'Kibin', val: 1695, pdp: true },
  { no: 16, kec: 'Kragilan', fas: 'Kragilan', val: 1081, pdp: true },
  { no: 16, kec: 'Kragilan', fas: 'Pematang', val: 794, pdp: false },
  { no: 17, kec: 'Waringinkurung', fas: 'Waringinkurung', val: 1193, pdp: true },
  { no: 17, kec: 'Waringinkurung', fas: 'RS Bethsaida', val: 64, pdp: false },
  { no: 18, kec: 'Mancak', fas: 'Mancak', val: 1218, pdp: true },
  { no: 19, kec: 'Anyar', fas: 'Anyar', val: 1938, pdp: true },
  { no: 20, kec: 'Bojonegara', fas: 'Bojonegara', val: 992, pdp: false },
  { no: 20, kec: 'Bojonegara', fas: 'RS Tonggak Husada', val: 57, pdp: false },
  { no: 21, kec: 'Puloampel', fas: 'Puloampel', val: 874, pdp: false },
  { no: 22, kec: 'Kramatwatu', fas: 'Kramatwatu', val: 2668, pdp: true },
  { no: 22, kec: 'Kramatwatu', fas: 'RS Kurnia Serang', val: 510, pdp: false },
  { no: 22, kec: 'Kramatwatu', fas: 'RS Permata Serdang', val: 97, pdp: false },
  { no: 23, kec: 'Ciruas', fas: 'Ciruas', val: 2648, pdp: true },
  { no: 23, kec: 'Ciruas', fas: 'RS Hermina Ciruas', val: 706, pdp: true },
  { no: 24, kec: 'Pontang', fas: 'Pontang', val: 1021, pdp: true },
  { no: 25, kec: 'Carenang', fas: 'Carenang', val: 916, pdp: false },
  { no: 26, kec: 'Binuang', fas: 'Binuang', val: 739, pdp: false },
  { no: 27, kec: 'Tirtayasa', fas: 'Tirtayasa', val: 1243, pdp: false },
  { no: 28, kec: 'Tanara', fas: 'Tanara', val: 1100, pdp: true },
  { no: 29, kec: 'Lebakwangi', fas: 'Lebakwangi', val: 838, pdp: true },
  { no: 30, kec: 'Serang', fas: 'RS Dradjat Prawiranegara', val: 1911, pdp: true },
];

export function createSeedRecords2025(): FacilityRecord[] {
  return RAW_SERANG_2025.map((row, idx) => ({
    id: `serang-2025-${idx + 1}`,
    kecamatanNo: row.no,
    kecamatan: row.kec,
    fasyankes: row.fas,
    edukasi: row.val,
    skrining: row.val,
    jumlahTerlayani: row.val,
    jumlahResiko: row.val,
    kelompokResiko: [...DEFAULT_RISK_GROUPS],
    statusPelayanan: 'Sudah Terlayani',
    layananKT: true,
    layananPDP: row.pdp,
    ketFormat1: '',
    ketFormat4: row.pdp ? '' : 'Belum PDP',
  }));
}

export function createInitialPeriods(): ReportPeriod[] {
  return [
    {
      id: 'periode-2025',
      tahun: 2025,
      label: 'Tahun 2025 (Kab. Serang)',
      records: createSeedRecords2025(),
      updatedAt: '2026-03-09T09:00:00.000Z',
    },
  ];
}
