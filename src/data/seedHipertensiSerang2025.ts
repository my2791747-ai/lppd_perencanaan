import { HipertensiFacilityRecord, HipertensiPeriod } from '../types/hipertensi';

// Tuple: [kecamatanNo, kecamatan, subGroup, fasyankes, pembilangVal, penduduk15, estimasiHt]
const RAW_HIPERTENSI_2025: [number, string, string, string, number, number, number][] = [
  [1, 'Cinangka', 'Cinangka', 'Puskesmas Cinangka', 2988, 49600, 2976],
  [2, 'Padarincang', 'Padarincang', 'Puskesmas Padarincang', 3447, 57453, 3447],
  [3, 'Ciomas', 'Ciomas', 'Puskesmas Ciomas', 1977, 35382, 2123],
  [4, 'Pabuaran', 'Pabuaran', 'Puskesmas Pabuaran', 2166, 36093, 2166],
  [5, 'Gunungsari', 'Gunungsari', 'Puskesmas Gunungsari', 1204, 19043, 1143],
  [6, 'Baros', 'Baros', 'Puskesmas Baros', 2857, 47616, 2857],
  [7, 'Petir', 'Petir', 'Puskesmas Petir', 2433, 50208, 3012],
  [8, 'Tunjungteja', 'Tunjungteja', 'Puskesmas Tunjungteja', 2288, 38131, 2288],
  [9, 'Cikeusal', 'Cikeusal', 'Puskesmas Cikeusal', 3767, 62776, 3767],
  [10, 'Pamarayan', 'Pamarayan', 'Puskesmas Pamarayan', 2954, 49065, 2944],
  [11, 'Bandung', 'Bandung', 'Puskesmas Bandung', 1873, 31209, 1873],
  [12, 'Jawilan', 'Jawilan', 'Puskesmas Jawilan', 2945, 49090, 2945],

  [13, 'Kopo', 'Kopo', 'Puskesmas Kopo', 1379, 22975, 1379],
  [13, 'Kopo', 'Nyompok', 'Puskesmas Nyompok', 1397, 21165, 1270],

  [14, 'Cikande', 'Cikande', 'Puskesmas Cikande', 5229, 88757, 5325],
  [14, 'Cikande', 'Cikande', 'Klinik Gandi Medika', 54, 0, 0],
  [14, 'Cikande', 'Cikande', 'Klinik Varian Medika', 180, 0, 0],

  [15, 'Kibin', 'Kibin', 'Puskesmas Kibin', 1634, 46819, 2809],
  [15, 'Kibin', 'Kibin', 'Klinik Gama Tama', 300, 0, 0],
  [15, 'Kibin', 'Kibin', 'Klinik Gama Tama 2', 869, 0, 0],
  [15, 'Kibin', 'Kibin', 'Klinik Muchibat', 86, 0, 0],

  [16, 'Kragilan', 'Kragilan', 'Puskesmas Kragilan', 2226, 36994, 2220],
  [16, 'Kragilan', 'Pematang', 'Puskesmas Pematang', 745, 28264, 1696],

  [17, 'Waringinkurung', 'Waringinkurung', 'Puskesmas Waringinkurung', 2407, 40076, 2405],
  [18, 'Mancak', 'Mancak', 'Puskesmas Mancak', 2369, 39489, 2369],

  [19, 'Anyar', 'Anyar', 'Puskesmas Anyar', 2202, 47401, 2844],
  [19, 'Anyar', 'Anyar', 'Klinik Afina', 588, 0, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Rahma Medika', 15, 0, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Putra Banten', 58, 0, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Retro Medika', 9, 0, 0],

  [20, 'Bojonegara', 'Bojonegara', 'Puskesmas Bojonegara', 2382, 39707, 2382],

  [21, 'Puloampel', 'Puloampel', 'Puskesmas Puloampel', 1677, 31067, 1864],
  [21, 'Puloampel', 'Puloampel', 'Klinik Salira', 11, 0, 0],
  [21, 'Puloampel', 'Puloampel', 'Klinik Keluarga', 188, 0, 0],

  [22, 'Kramatwatu', 'Kramatwatu', 'Puskesmas Kramatwatu', 3881, 80181, 4811],
  [23, 'Ciruas', 'Ciruas', 'Puskesmas Ciruas', 3975, 66251, 3975],
  [24, 'Pontang', 'Pontang', 'Puskesmas Pontang', 2297, 38285, 2297],
  [25, 'Carenang', 'Carenang', 'Puskesmas Carenang', 1951, 32509, 1951],
  [26, 'Binuang', 'Binuang', 'Puskesmas Binuang', 1576, 26238, 1574],
  [27, 'Tirtayasa', 'Tirtayasa', 'Puskesmas Tirtayasa', 2328, 38548, 2313],
  [28, 'Tanara', 'Tanara', 'Puskesmas Tanara', 1993, 34956, 2097],
  [29, 'Lebakwangi', 'Lebakwangi', 'Puskesmas Lebakwangi', 1900, 32095, 1926],
];

export const SEED_HIPERTENSI_2025: HipertensiFacilityRecord[] = RAW_HIPERTENSI_2025.map((r, i) => ({
  id: `ht-2025-${i + 1}`,
  kecamatanNo: r[0],
  kecamatan: r[1],
  subGroup: r[2],
  fasyankes: r[3],
  pengukuranTekananDarah: r[4],
  edukasiNonFarmakologi: r[4],
  pelayananFarmakologi: r[4],
  konselingKepatuhan: r[4],
  jumlahFasyankes: r[4],
  pendudukUsia15: r[5],
  estimasiHipertensi: r[6],
  ket: '',
}));

export function createInitialHipertensiPeriods(): HipertensiPeriod[] {
  return [
    {
      id: 'ht-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_HIPERTENSI_2025.map((r) => ({ ...r })),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
