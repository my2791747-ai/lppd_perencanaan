import { Usia1559FacilityRecord, Usia1559Period } from '../types/usia1559';

// Tuple: [kecamatanNo, kecamatan, subGroup, fasyankes, jumlahFasyankes, sasaranUsia1559, capaianDisplay]
const RAW_USIA_1559_2025: [number, string, string, string, number, number, string?][] = [
  [1, 'Cinangka', 'Cinangka', 'Puskesmas Cinangka', 43227, 42826, '99'],
  [1, 'Cinangka', 'Cinangka', 'Klinik Bertha Medika', 1303, 0],

  [2, 'Padarincang', 'Padarincang', 'Puskesmas Padarincang', 43074, 50492, '117.22'],
  [2, 'Padarincang', 'Padarincang', 'Klinik Mega', 1352, 0],
  [2, 'Padarincang', 'Padarincang', 'Klinik dr. Samsul', 2100, 0],
  [2, 'Padarincang', 'Padarincang', 'PMB Bidan', 2514, 0],

  [3, 'Ciomas', 'Ciomas', 'Puskesmas Ciomas', 30459, 31428, '103.18'],

  [4, 'Pabuaran', 'Pabuaran', 'Puskesmas Pabuaran', 26645, 32146, '120.65'],
  [4, 'Pabuaran', 'Pabuaran', 'Klinik Ikhlas Medika 5', 467, 0],
  [4, 'Pabuaran', 'Pabuaran', 'Klinik Bai Mahdi', 1448, 0],
  [4, 'Pabuaran', 'Pabuaran', 'PMB Bd. Oos', 1400, 0],
  [4, 'Pabuaran', 'Pabuaran', 'PMB Bd. Ida', 240, 0],

  [5, 'Gunungsari', 'Gunungsari', 'Puskesmas Gunungsari', 13953, 17062, '122.28'],

  [6, 'Baros', 'Baros', 'Puskesmas Baros', 42201, 42128, '100'],
  [6, 'Baros', 'Baros', 'RS Otika', 860, 0],

  [7, 'Petir', 'Petir', 'Puskesmas Petir', 42859, 44254, '103.25'],

  [8, 'Tunjungteja', 'Tunjungteja', 'Puskesmas Tunjungteja', 32895, 33465, '101.73'],

  [9, 'Cikeusal', 'Cikeusal', 'Puskesmas Cikeusal', 52317, 55206, '106'],
  [9, 'Cikeusal', 'Cikeusal', "Klinik AMC (Assa'adah Medical Care)", 3935, 0],

  [10, 'Pamarayan', 'Pamarayan', 'Puskesmas Pamarayan', 41909, 43502, '103.80'],

  [11, 'Bandung', 'Bandung', 'Puskesmas Bandung', 27022, 27697, '102'],
  [11, 'Bandung', 'Bandung', 'Klinik Verena Medika', 675, 0],

  [12, 'Jawilan', 'Jawilan', 'Puskesmas Jawilan', 44115, 44115, '100'],
  [12, 'Jawilan', 'Jawilan', 'Klinik Citra Sehat Medika', 532, 0],
  [12, 'Jawilan', 'Jawilan', 'Klinik Kartini Jawilan', 40, 0],
  [12, 'Jawilan', 'Jawilan', 'Klinik Modern Medika Kareo', 160, 0],

  [13, 'Kopo', 'Kopo', 'Puskesmas Kopo', 20388, 20388, '100'],
  [13, 'Kopo', 'Kopo', 'Klinik Insan', 1199, 0],
  [13, 'Kopo', 'Nyompok', 'Puskesmas Nyompok', 18745, 18737, '100'],

  [14, 'Cikande', 'Cikande', 'Puskesmas Cikande', 81176, 80827, '100'],
  [14, 'Cikande', 'Cikande', 'Klinik Gandi Medika', 150, 0],
  [14, 'Cikande', 'Cikande', 'Klinik Varian Medika', 259, 0],

  [15, 'Kibin', 'Kibin', 'Puskesmas Kibin', 24679, 42652, '173'],
  [15, 'Kibin', 'Kibin', 'Klinik Pratama Gama Tama', 8093, 0],
  [15, 'Kibin', 'Kibin', 'Klinik Pratama Gama Tama 2', 10656, 0],
  [15, 'Kibin', 'Kibin', 'Klinik Muchibbat', 118, 0],

  [16, 'Kragilan', 'Kragilan', 'Puskesmas Kragilan', 29652, 33676, '114'],
  [16, 'Kragilan', 'Kragilan', 'Klinik Pratama Modern Medika Kragilan', 5585, 0],
  [16, 'Kragilan', 'Pematang', 'Puskesmas Pematang', 24526, 25591, '104.34'],

  [17, 'Waringinkurung', 'Waringinkurung', 'Puskesmas Waringinkurung', 35874, 35874, '100'],
  [18, 'Mancak', 'Mancak', 'Puskesmas Mancak', 34543, 34543, '100'],

  [19, 'Anyar', 'Anyar', 'Puskesmas Anyar', 24623, 40894, '166'],
  [19, 'Anyar', 'Anyar', 'Klinik Afina', 15107, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Annisa Medika', 135, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Rahma Medika', 524, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Putra Banten I', 1566, 0],
  [19, 'Anyar', 'Anyar', 'Klinik Retno Medika', 2022, 0],

  [20, 'Bojonegara', 'Bojonegara', 'Puskesmas Bojonegara', 35273, 35373, '100'],
  [20, 'Bojonegara', 'Bojonegara', 'Klinik Rahima', 420, 0],

  [21, 'Puloampel', 'Puloampel', 'Puskesmas Pulo Ampel', 27277, 27277, '100'],
  [21, 'Puloampel', 'Puloampel', 'Klinik Keluarga', 1524, 0],
  [21, 'Puloampel', 'Puloampel', 'Klinik Salira', 301, 0],

  [22, 'Kramatwatu', 'Kramatwatu', 'Puskesmas Kramatwatu', 71142, 71142, '100'],
  [22, 'Kramatwatu', 'Kramatwatu', 'Klinik Murasaki Medika', 1399, 0],
  [22, 'Kramatwatu', 'Kramatwatu', 'Klinik Tiara Medika', 91, 0],

  [23, 'Ciruas', 'Ciruas', 'Puskesmas Ciruas', 59957, 59957, '100'],
  [23, 'Ciruas', 'Ciruas', 'Klinik Khoirunnisa', 1080, 0],

  [24, 'Pontang', 'Pontang', 'Puskesmas Pontang', 31767, 33186, '104.47'],
  [24, 'Pontang', 'Pontang', 'Klink Burak Medika', 174, 0],

  [25, 'Carenang', 'Carenang', 'Puskesmas Carenang', 28040, 27950, '100'],
  [26, 'Binuang', 'Binuang', 'Puskesmas Binuang', 20032, 23073, '115.18'],

  [27, 'Tirtayasa', 'Tirtayasa', 'Puskesmas Tirtayasa', 33379, 33378, '100'],
  [27, 'Tirtayasa', 'Tirtayasa', 'Klinik Dokter Ully', 390, 0],

  [28, 'Tanara', 'Tanara', 'Puskesmas Tanara', 29994, 30723, '102.43'],
  [29, 'Lebakwangi', 'Lebakwangi', 'Puskesmas Lebakwangi', 27866, 27866, '100'],
];

export const SEED_USIA_1559_2025: Usia1559FacilityRecord[] = RAW_USIA_1559_2025.map((r, i) => ({
  id: `u1559-2025-${i + 1}`,
  kecamatanNo: r[0],
  kecamatan: r[1],
  subGroup: r[2],
  fasyankes: r[3],
  jumlahFasyankes: r[4],
  sasaranUsia1559: r[5],
  ...(r[6] ? { capaianDisplay: r[6] } : {}),
  ket: '',
}));

export function createInitialUsia1559Periods(): Usia1559Period[] {
  return [
    {
      id: 'u1559-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_USIA_1559_2025.map((r) => ({ ...r })),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
