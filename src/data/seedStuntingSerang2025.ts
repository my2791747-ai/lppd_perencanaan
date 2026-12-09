import { StuntingFacilityRecord, StuntingPeriod } from '../types/stunting';

// [no, kec, faskes, desa, L, P, sangatPendek, pendek, normal]
const RAW_STUNTING_2025: [number, string, string, number, number, number, number, number, number][] = [
  [1, 'Cinangka', 'Cinangka', 14, 2628, 2488, 10, 19, 5042],
  [2, 'Padarincang', 'Padarincang', 14, 2128, 1473, 30, 56, 3507],
  [3, 'Ciomas', 'Ciomas', 11, 1227, 1147, 15, 67, 2251],
  [4, 'Pabuaran', 'Pabuaran', 8, 1456, 1319, 89, 211, 2455],
  [5, 'Gunungsari', 'Gunungsari', 7, 1081, 957, 43, 77, 1912],
  [6, 'Baros', 'Baros', 14, 1344, 1488, 20, 34, 1908],
  [7, 'Petir', 'Petir', 15, 2580, 1834, 50, 85, 4232],
  [8, 'Tunjungteja', 'Tunjungteja', 9, 1875, 1763, 62, 122, 3433],
  [9, 'Cikeusal', 'Cikeusal', 17, 2363, 1154, 21, 68, 3155],
  [10, 'Pamarayan', 'Pamarayan', 10, 2285, 2176, 63, 138, 4250],
  [11, 'Bandung', 'Bandung', 8, 1316, 1226, 19, 100, 2386],
  [12, 'Jawilan', 'Jawilan', 9, 2452, 2387, 6, 11, 4733],
  [13, 'Kopo', 'Kopo', 5, 624, 662, 10, 23, 1250],
  [13, 'Kopo', 'Nyompok', 5, 773, 700, 8, 5, 1409],
  [14, 'Cikande', 'Cikande', 13, 3799, 3436, 128, 236, 6711],
  [15, 'Kibin', 'Kibin', 9, 2391, 1806, 4, 5, 3780],
  [16, 'Kragilan', 'Kragilan', 6, 1608, 1318, 3, 2, 2360],
  [16, 'Kragilan', 'Pematang', 6, 938, 1676, 24, 11, 2444],
  [17, 'Waringinkurung', 'Waringinkurung', 11, 1504, 1324, 8, 38, 2728],
  [18, 'Mancak', 'Mancak', 14, 2205, 1682, 60, 77, 3699],
  [19, 'Anyar', 'Anyar', 12, 2033, 1434, 16, 67, 3271],
  [20, 'Bojonegara', 'Bojonegara', 11, 1907, 1685, 13, 51, 3395],
  [21, 'Puloampel', 'Puloampel', 9, 1211, 1191, 17, 24, 2310],
  [22, 'Kramatwatu', 'Kramatwatu', 15, 3615, 3179, 35, 167, 6557],
  [23, 'Ciruas', 'Ciruas', 15, 2675, 2385, 74, 198, 4738],
  [24, 'Pontang', 'Pontang', 11, 1779, 1664, 54, 105, 3277],
  [25, 'Carenang', 'Carenang', 8, 1425, 1381, 6, 9, 2617],
  [26, 'Binuang', 'Binuang', 7, 1951, 942, 20, 85, 2788],
  [27, 'Tirtayasa', 'Tirtayasa', 14, 261, 1791, 37, 29, 1734],
  [28, 'Tanara', 'Tanara', 9, 2444, 1158, 48, 115, 3427],
  [29, 'Lebakwangi', 'Lebakwangi', 10, 1601, 1009, 49, 61, 2493],
];

export function createInitialStuntingPeriods(): StuntingPeriod[] {
  const records: StuntingFacilityRecord[] = RAW_STUNTING_2025.map((r, i) => ({
    id: `stunting-2025-${i + 1}`,
    kecamatanNo: r[0],
    kecamatan: r[1],
    fasyankes: r[2],
    desaKelurahan: r[3],
    lakiLaki: r[4],
    perempuan: r[5],
    sangatPendek: r[6],
    pendek: r[7],
    normal: r[8],
    ket: '',
  }));

  return [
    {
      id: 'stunting-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records,
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
