import { BalitaFacilityRecord, BalitaPeriod } from '../types/balita';

const RAW_BALITA_2025: [number, string, string, number, number, number][] = [
  [1, 'Cinangka', 'Cinangka', 729, 897, 2794],
  [2, 'Padarincang', 'Padarincang', 1095, 1273, 3592],
  [3, 'Ciomas', 'Ciomas', 696, 839, 2502],
  [4, 'Pabuaran', 'Pabuaran', 704, 833, 2653],
  [5, 'Gunungsari', 'Gunungsari', 377, 507, 1422],
  [6, 'Baros', 'Baros', 966, 1195, 3327],
  [7, 'Petir', 'Petir', 944, 1188, 3582],
  [8, 'Tunjungteja', 'Tunjungteja', 733, 876, 2781],
  [9, 'Cikeusal', 'Cikeusal', 1233, 1427, 4232],
  [10, 'Pamarayan', 'Pamarayan', 977, 1167, 3523],
  [11, 'Bandung', 'Bandung', 601, 786, 2248],
  [12, 'Jawilan', 'Jawilan', 997, 1253, 3460],
  [13, 'Kopo', 'Kopo', 455, 475, 1504],
  [13, 'Kopo', 'Nyompok', 315, 420, 1474],
  [14, 'Cikande', 'Cikande', 1625, 2072, 6183],
  [15, 'Kibin', 'Kibin', 971, 1172, 3643],
  [16, 'Kragilan', 'Kragilan', 671, 745, 2258],
  [16, 'Kragilan', 'Pematang', 484, 579, 2080],
  [17, 'Waringinkurung', 'Waringinkurung', 722, 847, 2860],
  [18, 'Mancak', 'Mancak', 690, 862, 2512],
  [19, 'Anyar', 'Anyar', 707, 935, 2799],
  [20, 'Bojonegara', 'Bojonegara', 775, 927, 3006],
  [21, 'Puloampel', 'Puloampel', 579, 704, 2074],
  [22, 'Kramatwatu', 'Kramatwatu', 1397, 1650, 5143],
  [23, 'Ciruas', 'Ciruas', 1097, 1272, 4101],
  [24, 'Pontang', 'Pontang', 622, 764, 2348],
  [25, 'Carenang', 'Carenang', 618, 671, 2234],
  [26, 'Binuang', 'Binuang', 525, 599, 1746],
  [27, 'Tirtayasa', 'Tirtayasa', 676, 820, 2557],
  [28, 'Tanara', 'Tanara', 686, 883, 2462],
  [29, 'Lebakwangi', 'Lebakwangi', 583, 698, 1924],
];

export const SEED_BALITA_2025: BalitaFacilityRecord[] = RAW_BALITA_2025.map((r, i) => ({
  id: `balita-2025-${i + 1}`,
  kecamatanNo: r[0],
  kecamatan: r[1],
  fasyankes: r[2],
  dilayani12_23: r[3],
  dilayani24_35: r[4],
  dilayani36_59: r[5],
  sasaran12_23: r[3],
  sasaran24_35: r[4],
  sasaran36_59: r[5],
  ket: '',
}));

export function createInitialBalitaPeriods(): BalitaPeriod[] {
  return [
    {
      id: 'balita-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_BALITA_2025.map((r) => ({ ...r })),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
