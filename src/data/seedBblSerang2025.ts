import { BblFacilityRecord, BblPeriod } from '../types/bbl';

interface SeedBblRow {
  kecamatanNo: number;
  kecamatan: string;
  fasyankes: string;
  jumlahDilayani: number;
  jumlahSasaran: number;
}

const RAW_BBL_SERANG_2025: SeedBblRow[] = [
  { kecamatanNo: 1, kecamatan: 'Cinangka', fasyankes: 'Cinangka', jumlahDilayani: 1109, jumlahSasaran: 1109 },
  { kecamatanNo: 2, kecamatan: 'Padarincang', fasyankes: 'Padarincang', jumlahDilayani: 1321, jumlahSasaran: 1321 },
  { kecamatanNo: 3, kecamatan: 'Ciomas', fasyankes: 'Ciomas', jumlahDilayani: 823, jumlahSasaran: 823 },
  { kecamatanNo: 4, kecamatan: 'Pabuaran', fasyankes: 'Pabuaran', jumlahDilayani: 835, jumlahSasaran: 835 },
  { kecamatanNo: 5, kecamatan: 'Gunungsari', fasyankes: 'Gunungsari', jumlahDilayani: 446, jumlahSasaran: 446 },
  { kecamatanNo: 6, kecamatan: 'Baros', fasyankes: 'Baros', jumlahDilayani: 1116, jumlahSasaran: 1116 },
  { kecamatanNo: 7, kecamatan: 'Petir', fasyankes: 'Petir', jumlahDilayani: 1162, jumlahSasaran: 1162 },
  { kecamatanNo: 8, kecamatan: 'Tunjungteja', fasyankes: 'Tunjungteja', jumlahDilayani: 880, jumlahSasaran: 880 },
  { kecamatanNo: 9, kecamatan: 'Cikeusal', fasyankes: 'Cikeusal', jumlahDilayani: 1439, jumlahSasaran: 1439 },
  { kecamatanNo: 10, kecamatan: 'Pamarayan', fasyankes: 'Pamarayan', jumlahDilayani: 1131, jumlahSasaran: 1131 },
  { kecamatanNo: 11, kecamatan: 'Bandung', fasyankes: 'Bandung', jumlahDilayani: 715, jumlahSasaran: 715 },
  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Jawilan', jumlahDilayani: 1135, jumlahSasaran: 1135 },
  { kecamatanNo: 13, kecamatan: 'Kopo', fasyankes: 'Kopo', jumlahDilayani: 530, jumlahSasaran: 530 },
  { kecamatanNo: 13, kecamatan: 'Kopo', fasyankes: 'Nyompok', jumlahDilayani: 483, jumlahSasaran: 483 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Cikande', jumlahDilayani: 2041, jumlahSasaran: 2041 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Kibin', jumlahDilayani: 1093, jumlahSasaran: 1093 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', fasyankes: 'Kragilan', jumlahDilayani: 842, jumlahSasaran: 842 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', fasyankes: 'Pematang', jumlahDilayani: 650, jumlahSasaran: 650 },
  { kecamatanNo: 17, kecamatan: 'Waringinkurung', fasyankes: 'Waringinkurung', jumlahDilayani: 915, jumlahSasaran: 915 },
  { kecamatanNo: 18, kecamatan: 'Mancak', fasyankes: 'Mancak', jumlahDilayani: 899, jumlahSasaran: 899 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Anyar', jumlahDilayani: 1063, jumlahSasaran: 1063 },
  { kecamatanNo: 20, kecamatan: 'Bojonegara', fasyankes: 'Bojonegara', jumlahDilayani: 913, jumlahSasaran: 913 },
  { kecamatanNo: 21, kecamatan: 'Puloampel', fasyankes: 'Puloampel', jumlahDilayani: 711, jumlahSasaran: 711 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Kramatwatu', jumlahDilayani: 1804, jumlahSasaran: 1804 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Ciruas', jumlahDilayani: 1495, jumlahSasaran: 1495 },
  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'Pontang', jumlahDilayani: 866, jumlahSasaran: 866 },
  { kecamatanNo: 25, kecamatan: 'Carenang', fasyankes: 'Carenang', jumlahDilayani: 739, jumlahSasaran: 739 },
  { kecamatanNo: 26, kecamatan: 'Binuang', fasyankes: 'Binuang', jumlahDilayani: 600, jumlahSasaran: 600 },
  { kecamatanNo: 27, kecamatan: 'Tirtayasa', fasyankes: 'Tirtayasa', jumlahDilayani: 884, jumlahSasaran: 884 },
  { kecamatanNo: 28, kecamatan: 'Tanara', fasyankes: 'Tanara', jumlahDilayani: 810, jumlahSasaran: 810 },
  { kecamatanNo: 29, kecamatan: 'Lebakwangi', fasyankes: 'Lebakwangi', jumlahDilayani: 721, jumlahSasaran: 721 },
];

export const SEED_BBL_RECORDS_2025: BblFacilityRecord[] = RAW_BBL_SERANG_2025.map((row, idx) => ({
  id: `bbl-2025-${idx + 1}`,
  kecamatanNo: row.kecamatanNo,
  kecamatan: row.kecamatan,
  fasyankes: row.fasyankes,
  jumlahDilayani: row.jumlahDilayani,
  jumlahSasaran: row.jumlahSasaran,
  ket: '',
}));

export function createInitialBblPeriods(): BblPeriod[] {
  return [
    {
      id: 'bbl-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_BBL_RECORDS_2025,
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
