import { PendidikanDasarFacilityRecord, PendidikanDasarPeriod } from '../types/pendidikanDasar';

const RAW_PDD_2025: [number, string, string, number][] = [
  [1, 'Cinangka', 'Cinangka', 10358],
  [2, 'Padarincang', 'Padarincang', 5380],
  [3, 'Ciomas', 'Ciomas', 7284],
  [4, 'Pabuaran', 'Pabuaran', 8316],
  [5, 'Gunungsari', 'Gunungsari', 3841],
  [6, 'Baros', 'Baros', 11670],
  [7, 'Petir', 'Petir', 11044],
  [8, 'Tunjungteja', 'Tunjungteja', 9485],
  [9, 'Cikeusal', 'Cikeusal', 11663],
  [10, 'Pamarayan', 'Pamarayan', 10214],
  [11, 'Bandung', 'Bandung', 5676],
  [12, 'Jawilan', 'Jawilan', 15494],
  [13, 'Kopo', 'Kopo', 5831],
  [13, 'Kopo', 'Nyompok', 4929],
  [14, 'Cikande', 'Cikande', 19462],
  [15, 'Kibin', 'Kibin', 8130],
  [16, 'Kragilan', 'Kragilan', 7567],
  [16, 'Kragilan', 'Pematang', 6342],
  [17, 'Waringinkurung', 'Waringinkurung', 8387],
  [18, 'Mancak', 'Mancak', 5901],
  [19, 'Anyar', 'Anyar', 9390],
  [20, 'Bojonegara', 'Bojonegara', 7431],
  [21, 'Puloampel', 'Puloampel', 5833],
  [22, 'Kramatwatu', 'Kramatwatu', 16992],
  [23, 'Ciruas', 'Ciruas', 13494],
  [24, 'Pontang', 'Pontang', 7182],
  [25, 'Carenang', 'Carenang', 7113],
  [26, 'Binuang', 'Binuang', 8182],
  [27, 'Tirtayasa', 'Tirtayasa', 8030],
  [28, 'Tanara', 'Tanara', 7568],
  [29, 'Lebakwangi', 'Lebakwangi', 5879],
];

export const SEED_PENDIDIKAN_DASAR_2025: PendidikanDasarFacilityRecord[] = RAW_PDD_2025.map(
  (r, i) => ({
    id: `pdd-2025-${i + 1}`,
    kecamatanNo: r[0],
    kecamatan: r[1],
    fasyankes: r[2],
    diSekolah: r[3],
    diPanti: 0,
    sasaran: r[3],
    ket: '',
  })
);

export function createInitialPendidikanDasarPeriods(): PendidikanDasarPeriod[] {
  return [
    {
      id: 'pdd-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_PENDIDIKAN_DASAR_2025.map((r) => ({ ...r })),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
