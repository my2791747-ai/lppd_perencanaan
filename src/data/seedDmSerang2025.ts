import { DmFacilityRecord, DmPeriod } from '../types/diabetes';

interface DmSeedRow {
  no: number;
  kec: string;
  fas: string;
  dm: number;
  pop15: number;
  mergeF2?: boolean;
}

const RAW_DM_SERANG_2025: DmSeedRow[] = [
  { no: 1, kec: 'Cinangka', fas: 'Puskesmas Cinangka', dm: 496, pop15: 49600 },
  { no: 2, kec: 'Padarincang', fas: 'Puskesmas Padarincang', dm: 575, pop15: 57453 },
  { no: 3, kec: 'Ciomas', fas: 'Puskesmas Ciomas', dm: 354, pop15: 35382 },
  { no: 4, kec: 'Pabuaran', fas: 'Puskesmas Pabuaran', dm: 361, pop15: 36093 },
  { no: 5, kec: 'Gunungsari', fas: 'Puskesmas Gunungsari', dm: 190, pop15: 19043 },
  { no: 6, kec: 'Baros', fas: 'Puskesmas Baros', dm: 476, pop15: 47616 },
  { no: 7, kec: 'Petir', fas: 'Puskesmas Petir', dm: 502, pop15: 50208 },
  { no: 8, kec: 'Tunjungteja', fas: 'Puskesmas Tunjungteja', dm: 381, pop15: 38131 },
  { no: 9, kec: 'Cikeusal', fas: 'Puskesmas Cikeusal', dm: 628, pop15: 62776 },
  { no: 10, kec: 'Pamarayan', fas: 'Puskesmas Pamarayan', dm: 491, pop15: 49065 },
  { no: 11, kec: 'Bandung', fas: 'Puskesmas Bandung', dm: 345, pop15: 31209 },
  { no: 12, kec: 'Jawilan', fas: 'Puskesmas Jawilan', dm: 491, pop15: 49090 },
  { no: 13, kec: 'Kopo', fas: 'Puskesmas Kopo', dm: 230, pop15: 22975 },
  { no: 13, kec: 'Kopo', fas: 'Puskesmas Nyompok', dm: 212, pop15: 21165 },
  { no: 14, kec: 'Cikande', fas: 'Puskesmas Cikande', dm: 888, pop15: 88757 },
  { no: 15, kec: 'Kibin', fas: 'Puskesmas Kibin', dm: 468, pop15: 46819 },
  { no: 16, kec: 'Kragilan', fas: 'Puskesmas Kragilan', dm: 352, pop15: 36994 },
  { no: 16, kec: 'Kragilan', fas: 'Puskesmas Pematang', dm: 201, pop15: 28264 },
  { no: 17, kec: 'Waringinkurung', fas: 'Puskesmas Waringinkurung', dm: 403, pop15: 40076 },
  { no: 18, kec: 'Mancak', fas: 'Puskesmas Mancak', dm: 395, pop15: 39489 },
  { no: 19, kec: 'Anyar', fas: 'Puskesmas Anyar', dm: 525, pop15: 47401 },
  { no: 20, kec: 'Bojonegara', fas: 'Puskesmas Bojonegara', dm: 389, pop15: 39707, mergeF2: true },
  { no: 20, kec: 'Bojonegara', fas: 'Klinik Rahima', dm: 10, pop15: 0, mergeF2: true },
  { no: 21, kec: 'Puloampel', fas: 'Puskesmas Puloampel', dm: 311, pop15: 31067 },
  { no: 22, kec: 'Kramatwatu', fas: 'Puskesmas Kramatwatu', dm: 802, pop15: 80181 },
  { no: 23, kec: 'Ciruas', fas: 'Puskesmas Ciruas', dm: 663, pop15: 66251 },
  { no: 24, kec: 'Pontang', fas: 'Puskesmas Pontang', dm: 383, pop15: 38285 },
  { no: 25, kec: 'Carenang', fas: 'Puskesmas Carenang', dm: 325, pop15: 32509 },
  { no: 26, kec: 'Binuang', fas: 'Puskesmas Binuang', dm: 262, pop15: 26238 },
  { no: 27, kec: 'Tirtayasa', fas: 'Puskesmas Tirtayasa', dm: 423, pop15: 38548 },
  { no: 28, kec: 'Tanara', fas: 'Puskesmas Tanara', dm: 350, pop15: 34956 },
  { no: 29, kec: 'Lebakwangi', fas: 'Puskesmas Lebakwangi', dm: 321, pop15: 32095 },
];

export function createSeedDmRecords2025(): DmFacilityRecord[] {
  return RAW_DM_SERANG_2025.map((row, idx) => ({
    id: `dm-serang-2025-${idx + 1}`,
    kecamatanNo: row.no,
    kecamatan: row.kec,
    fasyankes: row.fas,
    pemeriksaanKlinis: row.dm,
    pemeriksaanPenunjang: row.dm,
    terapiNonFarmakologi: row.dm,
    terapiFarmakologi: row.dm,
    jumlahFasyankes: row.dm,
    pendudukUsia15: row.pop15,
    estimasiDm: row.dm,
    mergeFormat2Kecamatan: Boolean(row.mergeF2),
    ket: '',
  }));
}

export function createInitialDmPeriods(): DmPeriod[] {
  return [
    {
      id: 'dm-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025 (Kab. Serang)',
      records: createSeedDmRecords2025(),
      updatedAt: '2026-03-09T09:00:00.000Z',
    },
  ];
}
