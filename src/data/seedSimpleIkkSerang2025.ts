import { SimpleIkkConfig, SimpleIkkPeriod, SimpleIkkRecord } from '../types/simpleIkk';

export const KEMATIAN_IBU_CONFIG: SimpleIkkConfig = {
  moduleId: 'kematianibu',
  ikkCode: 'IKK 1.b.1',
  shortLabel: 'Presentase Kematian Ibu',
  backupPrefix: 'Kematian_Ibu_IKK_1b1',
  boxLine2: 'Pembilang dan Penyebut',
  titleLines: ['PRESENTASE KEMATIAN IBU'],
  hasDiPrefix: false,
  col3Header: 'Puskesmas',
  col4Header: 'Jumlah kematian ibu pada saat melahirkan dan setelah melahirkan',
  col5Header: 'Jumlah keseluruhan ibu melahirkan',
  col6Header: 'Persentase kematian ibu melahirkan',
  pembilangShortLabel: 'Kematian Ibu',
  penyebutShortLabel: 'Ibu Melahirkan',
  capaianShortLabel: 'Persentase (%)',
  capaianFormat: 'fixed2',
  summaryCard1Title: 'Total Kematian Ibu',
  summaryCard2Title: 'Keseluruhan Ibu Melahirkan',
  summaryCard3Title: 'Persentase Kematian Ibu',
  summaryCard4Title: 'Puskesmas Zero Kematian',
  summaryCard4Subtitle: 'Puskesmas dengan 0 kasus kematian ibu',
  summaryTableTitle: 'Distribusi Kematian Ibu & Ibu Melahirkan per Kecamatan',
  summaryTableSubtitle: 'Urutan berdasarkan jumlah kematian ibu dan volume ibu melahirkan.',
  sortDescendingInSummary: true,
  lowerIsBetter: true,
};

export const IBU_HAMIL_CONFIG: SimpleIkkConfig = {
  moduleId: 'ibuhamil',
  ikkCode: 'IKK 1.b.3',
  shortLabel: 'Pelayanan Ibu Hamil',
  backupPrefix: 'Ibu_Hamil_IKK_1b3',
  boxLine2: 'Pembilang dan Penyebut',
  titleLines: ['PERSENTASE PELAYANAN KESEHATAN IBU HAMIL SESUAI STANDAR'],
  hasDiPrefix: false,
  col3Header: 'Rumah Sakit / Puskesmas',
  col4Header: 'Jumlah Ibu Hamil Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar',
  col5Header: 'Jumlah Sasaran Ibu Bersalin',
  col6Header: 'Capaian (%)',
  pembilangShortLabel: 'Ibu Hamil Dilayani',
  penyebutShortLabel: 'Sasaran Ibu',
  capaianShortLabel: 'Capaian (%)',
  capaianFormat: 'fixed2',
  summaryCard1Title: 'Ibu Hamil Dilayani Standar',
  summaryCard2Title: 'Jumlah Sasaran',
  summaryCard3Title: 'Capaian Pelayanan Ibu Hamil',
  summaryCard4Title: 'Fasyankes Capai ≥ 100%',
  summaryCard4Subtitle: 'Puskesmas mencapai/melampaui target penuh',
  summaryTableTitle: 'Distribusi Pelayanan Kesehatan Ibu Hamil per Kecamatan',
  summaryTableSubtitle: 'Urutan berdasarkan jumlah ibu hamil yang mendapatkan pelayanan kesehatan sesuai standar.',
  sortDescendingInSummary: true,
  lowerIsBetter: false,
};

export const USIA_60_CONFIG: SimpleIkkConfig = {
  moduleId: 'usia60',
  ikkCode: 'IKK 1.b.9',
  shortLabel: 'Pelayanan Usia ≥ 60 Tahun',
  backupPrefix: 'Usia_60_Tahun_IKK_1b9',
  boxLine2: 'Pembilang / Penyebut',
  titleLines: [
    'PERSENTASE WARGA NEGARA USIA 60 TAHUN KE ATAS',
    'MENDAPATKAN PELAYANAN KESEHATAN SESUAI STANDAR',
  ],
  hasDiPrefix: false,
  col3Header: 'Rumah Sakit/Puskesmas',
  col4Header:
    'Jumlah Warga Negara Usia 60 Tahun keatas Yang Mendapatkan Pelayanan Kesehatan Sesuai Standar',
  col5Header: 'Jumlah Sasaran Warga Negara Usia 60 Tahun atau lebih',
  col6Header: 'Capaian (%)',
  pembilangShortLabel: 'Usia ≥60 Dilayani',
  penyebutShortLabel: 'Sasaran Usia ≥60',
  capaianShortLabel: 'Capaian (%)',
  capaianFormat: 'round0',
  summaryCard1Title: 'Lansia ≥ 60 Thn Dilayani',
  summaryCard2Title: 'Sasaran Usia ≥ 60 Tahun',
  summaryCard3Title: 'Capaian Pelayanan Lansia',
  summaryCard4Title: 'Fasyankes Capai 100%',
  summaryCard4Subtitle: 'Puskesmas mencapai target 100%',
  summaryTableTitle: 'Distribusi Pelayanan Kesehatan Warga Usia ≥ 60 Tahun per Kecamatan',
  summaryTableSubtitle:
    'Urutan berdasarkan jumlah warga negara usia 60 tahun ke atas yang mendapatkan pelayanan standar.',
  sortDescendingInSummary: true,
  lowerIsBetter: false,
};

function makeRecord(
  prefix: string,
  idx: number,
  kecamatanNo: number,
  kecamatan: string,
  fasyankes: string,
  pembilang: number,
  penyebut: number,
  capaianOverride?: number
): SimpleIkkRecord {
  return {
    id: `${prefix}-2025-${idx + 1}`,
    kecamatanNo,
    kecamatan,
    fasyankes,
    pembilang,
    penyebut,
    ...(capaianOverride !== undefined ? { capaianOverride } : {}),
    ket: '',
  };
}

// IKK 1.b.1 — Presentase Kematian Ibu Tahun 2025
const RAW_KEMATIAN_IBU_2025: [number, string, string, number, number][] = [
  [1, 'Cinangka', 'Cinangka', 1, 1166],
  [2, 'Padarincang', 'Padarincang', 2, 1028],
  [3, 'Ciomas', 'Ciomas', 2, 815],
  [4, 'Pabuaran', 'Pabuaran', 1, 670],
  [5, 'Gunungsari', 'Gunungsari', 0, 346],
  [6, 'Baros', 'Baros', 0, 1120],
  [7, 'Petir', 'Petir', 0, 1012],
  [8, 'Tunjungteja', 'Tunjungteja', 1, 849],
  [9, 'Cikeusal', 'Cikeusal', 2, 1441],
  [10, 'Pamarayan', 'Pamarayan', 0, 915],
  [11, 'Bandung', 'Bandung', 0, 740],
  [12, 'Jawilan', 'Jawilan', 0, 1184],
  [13, 'Kopo', 'Kopo', 0, 555],
  [13, 'Kopo', 'Nyompok', 1, 537],
  [14, 'Cikande', 'Cikande', 4, 2213],
  [15, 'Kibin', 'Kibin', 0, 1200],
  [16, 'Kragilan', 'Kragilan', 1, 854],
  [16, 'Kragilan', 'Pematang', 2, 652],
  [17, 'Waringinkurung', 'Waringinkurung', 0, 890],
  [18, 'Mancak', 'Mancak', 1, 775],
  [19, 'Anyar', 'Anyar', 0, 1113],
  [20, 'Bojonegara', 'Bojonegara', 0, 759],
  [21, 'Puloampel', 'Puloampel', 0, 555],
  [22, 'Kramatwatu', 'Kramatwatu', 0, 1545],
  [23, 'Ciruas', 'Ciruas', 0, 1568],
  [24, 'Pontang', 'Pontang', 0, 822],
  [25, 'Carenang', 'Carenang', 1, 627],
  [26, 'Binuang', 'Binuang', 0, 617],
  [27, 'Tirtayasa', 'Tirtayasa', 1, 931],
  [28, 'Tanara', 'Tanara', 0, 620],
  [29, 'Lebakwangi', 'Lebakwangi', 0, 634],
];

// IKK 1.b.3 — Persentase Pelayanan Kesehatan Ibu Hamil Tahun 2025
const RAW_IBU_HAMIL_2025: [number, string, string, number, number][] = [
  [1, 'Cinangka', 'Cinangka', 1093, 1220],
  [2, 'Padarincang', 'Padarincang', 953, 1453],
  [3, 'Ciomas', 'Ciomas', 842, 905],
  [4, 'Pabuaran', 'Pabuaran', 809, 919],
  [5, 'Gunungsari', 'Gunungsari', 326, 490],
  [6, 'Baros', 'Baros', 1115, 1228],
  [7, 'Petir', 'Petir', 985, 1278],
  [8, 'Tunjungteja', 'Tunjungteja', 944, 968],
  [9, 'Cikeusal', 'Cikeusal', 1492, 1583],
  [10, 'Pamarayan', 'Pamarayan', 885, 1244],
  [11, 'Bandung', 'Bandung', 713, 787],
  [12, 'Jawilan', 'Jawilan', 1282, 1249],
  [13, 'Kopo', 'Kopo', 552, 583],
  [13, 'Kopo', 'Nyompok', 574, 532],
  [14, 'Cikande', 'Cikande', 2275, 2246],
  [15, 'Kibin', 'Kibin', 1182, 1202],
  [16, 'Kragilan', 'Kragilan', 844, 926],
  [16, 'Kragilan', 'Pematang', 649, 715],
  [17, 'Waringinkurung', 'Waringinkurung', 910, 1006],
  [18, 'Mancak', 'Mancak', 784, 989],
  [19, 'Anyar', 'Anyar', 1162, 1169],
  [20, 'Bojonegara', 'Bojonegara', 750, 1005],
  [21, 'Puloampel', 'Puloampel', 605, 782],
  [22, 'Kramatwatu', 'Kramatwatu', 1643, 1985],
  [23, 'Ciruas', 'Ciruas', 1630, 1645],
  [24, 'Pontang', 'Pontang', 813, 953],
  [25, 'Carenang', 'Carenang', 721, 813],
  [26, 'Binuang', 'Binuang', 620, 660],
  [27, 'Tirtayasa', 'Tirtayasa', 972, 972],
  [28, 'Tanara', 'Tanara', 537, 891],
  [29, 'Lebakwangi', 'Lebakwangi', 603, 793],
];

// IKK 1.b.9 — Persentase Warga Negara Usia 60 Tahun ke Atas Tahun 2025
const RAW_USIA_60_2025: [number, string, string, number, number, number?][] = [
  [1, 'Cinangka', 'Cinangka', 6393, 6774, 94],
  [2, 'Padarincang', 'Padarincang', 6745, 6961, 97],
  [3, 'Ciomas', 'Ciomas', 3928, 3954, 99],
  [4, 'Pabuaran', 'Pabuaran', 3658, 3947, 93],
  [5, 'Gunungsari', 'Gunungsari', 1931, 1981, 97],
  [6, 'Baros', 'Baros', 5476, 5488, 100],
  [7, 'Petir', 'Petir', 5508, 5954, 93],
  [8, 'Tunjungteja', 'Tunjungteja', 4557, 4666, 98],
  [9, 'Cikeusal', 'Cikeusal', 7222, 7570, 95],
  [10, 'Pamarayan', 'Pamarayan', 5355, 5563, 96],
  [11, 'Bandung', 'Bandung', 3198, 3512, 91],
  [12, 'Jawilan', 'Jawilan', 4050, 4975, 81],
  [13, 'Kopo', 'Kopo', 2487, 2587, 96],
  [13, 'Kopo', 'Nyompok', 2328, 2428, 99],
  [14, 'Cikande', 'Cikande', 7795, 7930, 98],
  [15, 'Kibin', 'Kibin', 4049, 4167, 97],
  [16, 'Kragilan', 'Kragilan', 2924, 3318, 88],
  [16, 'Kragilan', 'Pematang', 2462, 2673, 92],
  [17, 'Waringinkurung', 'Waringinkurung', 3750, 4202, 89],
  [18, 'Mancak', 'Mancak', 4946, 4946, 100],
  [19, 'Anyar', 'Anyar', 6507, 6507, 100],
  [20, 'Bojonegara', 'Bojonegara', 4232, 4334, 98],
  [21, 'Puloampel', 'Puloampel', 3680, 3790, 97],
  [22, 'Kramatwatu', 'Kramatwatu', 8550, 9039, 95],
  [23, 'Ciruas', 'Ciruas', 6027, 6294, 96],
  [24, 'Pontang', 'Pontang', 4992, 5099, 98],
  [25, 'Carenang', 'Carenang', 4559, 4559, 100],
  [26, 'Binuang', 'Binuang', 3075, 3165, 97],
  [27, 'Tirtayasa', 'Tirtayasa', 5053, 5170, 98],
  [28, 'Tanara', 'Tanara', 3920, 4233, 93],
  [29, 'Lebakwangi', 'Lebakwangi', 4127, 4229, 97],
];

export function createInitialKematianIbuPeriods(): SimpleIkkPeriod[] {
  return [
    {
      id: 'ki-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: RAW_KEMATIAN_IBU_2025.map((r, i) => makeRecord('ki', i, r[0], r[1], r[2], r[3], r[4])),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}

export function createInitialIbuHamilPeriods(): SimpleIkkPeriod[] {
  return [
    {
      id: 'ih-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: RAW_IBU_HAMIL_2025.map((r, i) => makeRecord('ih', i, r[0], r[1], r[2], r[3], r[4])),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}

export function createInitialUsia60Periods(): SimpleIkkPeriod[] {
  return [
    {
      id: 'u60-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: RAW_USIA_60_2025.map((r, i) =>
        makeRecord('u60', i, r[0], r[1], r[2], r[3], r[4], r[5])
      ),
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
