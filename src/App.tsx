import React, { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  LogOut,
  Plus,
  Printer,
  X,
} from 'lucide-react';
import { LoginView } from './components/LoginView';
import { UserManagementView } from './components/UserManagementView';
import {
  type AppUserProfile,
  changeOwnPassword,
  fetchCurrentUser,
  hasSessionToken,
  logoutFromApp,
} from './authApi';
import { DataManagerView } from './components/DataManagerView';
import { DmDataManagerView } from './components/DmDataManagerView';
import { DmReportSheet } from './components/DmReportSheet';
import { DmSummaryView } from './components/DmSummaryView';
import { ReportSheet } from './components/ReportSheet';
import { SettingsView } from './components/SettingsView';
import { SummaryView } from './components/SummaryView';
import { TbcDataManagerView } from './components/TbcDataManagerView';
import { TbcReportSheet } from './components/TbcReportSheet';
import { TbcSummaryView } from './components/TbcSummaryView';
import { OdgjDataManagerView } from './components/OdgjDataManagerView';
import { OdgjReportSheet } from './components/OdgjReportSheet';
import { OdgjSummaryView } from './components/OdgjSummaryView';
import { BblDataManagerView } from './components/BblDataManagerView';
import { BblReportSheet } from './components/BblReportSheet';
import { BblSummaryView } from './components/BblSummaryView';
import { IbuBersalinDataManagerView } from './components/IbuBersalinDataManagerView';
import { IbuBersalinReportSheet } from './components/IbuBersalinReportSheet';
import { IbuBersalinSummaryView } from './components/IbuBersalinSummaryView';
import { SimpleIkkDataManagerView } from './components/SimpleIkkDataManagerView';
import { SimpleIkkReportSheet } from './components/SimpleIkkReportSheet';
import { SimpleIkkSummaryView } from './components/SimpleIkkSummaryView';
import { StuntingDataManagerView } from './components/StuntingDataManagerView';
import { StuntingReportSheet } from './components/StuntingReportSheet';
import { StuntingSummaryView } from './components/StuntingSummaryView';
import { BalitaDataManagerView } from './components/BalitaDataManagerView';
import { BalitaReportSheet } from './components/BalitaReportSheet';
import { BalitaSummaryView } from './components/BalitaSummaryView';
import { PendidikanDasarDataManagerView } from './components/PendidikanDasarDataManagerView';
import { PendidikanDasarReportSheet } from './components/PendidikanDasarReportSheet';
import { PendidikanDasarSummaryView } from './components/PendidikanDasarSummaryView';
import { Usia1559DataManagerView } from './components/Usia1559DataManagerView';
import { Usia1559ReportSheet } from './components/Usia1559ReportSheet';
import { Usia1559SummaryView } from './components/Usia1559SummaryView';
import { HipertensiDataManagerView } from './components/HipertensiDataManagerView';
import { HipertensiReportSheet } from './components/HipertensiReportSheet';
import { HipertensiSummaryView } from './components/HipertensiSummaryView';
import { createInitialBalitaPeriods } from './data/seedBalitaSerang2025';
import { createInitialBblPeriods } from './data/seedBblSerang2025';
import { createInitialDmPeriods } from './data/seedDmSerang2025';
import { createInitialHipertensiPeriods } from './data/seedHipertensiSerang2025';
import { createInitialIbuBersalinPeriods } from './data/seedIbuBersalinSerang2025';
import { createInitialOdgjPeriods } from './data/seedOdgjSerang2025';
import { createInitialPendidikanDasarPeriods } from './data/seedPendidikanDasarSerang2025';
import { createInitialPeriods, DEFAULT_HEADER_SETTINGS } from './data/seedSerang2025';
import {
  IBU_HAMIL_CONFIG,
  KEMATIAN_IBU_CONFIG,
  USIA_60_CONFIG,
  createInitialIbuHamilPeriods,
  createInitialKematianIbuPeriods,
  createInitialUsia60Periods,
} from './data/seedSimpleIkkSerang2025';
import { createInitialStuntingPeriods } from './data/seedStuntingSerang2025';
import { createInitialTbcPeriods } from './data/seedTbcSerang2025';
import { createInitialUsia1559Periods } from './data/seedUsia1559Serang2025';
import { BalitaFacilityRecord, BalitaFormatId, BalitaPeriod } from './types/balita';
import { BblFacilityRecord, BblPeriod } from './types/bbl';
import { DmFacilityRecord, DmFormatId, DmPeriod } from './types/diabetes';
import {
  HipertensiFacilityRecord,
  HipertensiFormatId,
  HipertensiPeriod,
} from './types/hipertensi';
import {
  IbuBersalinFacilityRecord,
  IbuBersalinFormatId,
  IbuBersalinPeriod,
} from './types/ibuBersalin';
import {
  OdgjFacilityRecord,
  OdgjFormatId,
  OdgjPatientRecord,
  OdgjPeriod,
} from './types/odgj';
import {
  PendidikanDasarFacilityRecord,
  PendidikanDasarFormatId,
  PendidikanDasarPeriod,
} from './types/pendidikanDasar';
import {
  FacilityRecord,
  ReportFormatId,
  ReportHeaderSettings,
  ReportPeriod,
} from './types/report';
import { SimpleIkkConfig, SimpleIkkPeriod, SimpleIkkRecord } from './types/simpleIkk';
import { StuntingFacilityRecord, StuntingFormatId, StuntingPeriod } from './types/stunting';
import { TbcFacilityRecord, TbcFormatId, TbcPatientRecord, TbcPeriod } from './types/tbc';
import { Usia1559FacilityRecord, Usia1559Period } from './types/usia1559';
import { computeBalitaSummaryStats, exportBalitaToCsv } from './utils/balitaHelpers';
import { computeBblSummaryStats, exportBblToCsv, formatCapaianAngka } from './utils/bblHelpers';
import { computeDmSummaryStats, exportDmFormatToCsv } from './utils/dmHelpers';
import { computeHipertensiSummaryStats, exportHipertensiToCsv } from './utils/hipertensiHelpers';
import {
  computeIbuBersalinSummaryStats,
  exportIbuBersalinFormatToCsv,
} from './utils/ibuBersalinHelpers';
import { computeOdgjSummaryStats, exportOdgjFormatToCsv } from './utils/odgjHelpers';
import {
  computePddSummaryStats,
  exportPendidikanDasarToCsv,
} from './utils/pendidikanDasarHelpers';
import {
  computeSummaryStats,
  exportFormatToCsv,
  formatAngkaDashboard,
  formatPersen,
} from './utils/reportHelpers';
import {
  computeSimpleSummaryStats,
  exportSimpleIkkToCsv,
  formatSimpleCapaian,
} from './utils/simpleIkkHelpers';
import { computeStuntingSummaryStats, exportStuntingToCsv } from './utils/stuntingHelpers';
import { computeTbcSummaryStats, exportTbcFormatToCsv } from './utils/tbcHelpers';
import { computeUsia1559SummaryStats, exportUsia1559ToCsv } from './utils/usia1559Helpers';

type ReportModule =
  | 'kematianibu'
  | 'stunting'
  | 'ibuhamil'
  | 'ibubersalin'
  | 'bbl'
  | 'balita'
  | 'pendidikandasar'
  | 'usia1559'
  | 'usia60'
  | 'hipertensi'
  | 'dm'
  | 'odgj'
  | 'tbc'
  | 'hiv';
type AppTab = 'laporan' | 'data' | 'ringkasan' | 'pengaturan' | 'manajemen_user';

const VALID_MODULES: ReportModule[] = [
  'kematianibu',
  'stunting',
  'ibuhamil',
  'ibubersalin',
  'bbl',
  'balita',
  'pendidikandasar',
  'usia1559',
  'usia60',
  'hipertensi',
  'dm',
  'odgj',
  'tbc',
  'hiv',
];

const MODULE_LABELS: Record<ReportModule, string> = {
  kematianibu: 'Presentase Kematian Ibu',
  stunting: 'Prevalensi Stunting',
  ibuhamil: 'Pelayanan Ibu Hamil',
  ibubersalin: 'Ibu Bersalin',
  bbl: 'Bayi Baru Lahir',
  balita: 'Pelayanan Balita',
  pendidikandasar: 'Usia Pendidikan Dasar',
  usia1559: 'Pelayanan Usia 15-59 Tahun',
  usia60: 'Pelayanan Usia ≥ 60 Tahun',
  hipertensi: 'Pelayanan Hipertensi',
  dm: 'Diabetes Melitus',
  odgj: 'Pelayanan ODGJ Berat',
  tbc: 'Pelayanan TBC',
  hiv: 'HIV',
};

const SIMPLE_IKK_CONFIGS: Record<'kematianibu' | 'ibuhamil' | 'usia60', SimpleIkkConfig> = {
  kematianibu: KEMATIAN_IBU_CONFIG,
  ibuhamil: IBU_HAMIL_CONFIG,
  usia60: USIA_60_CONFIG,
};

const STORAGE_MODULE_KEY = 'sip_ikk_active_module_v1';
const STORAGE_KI_PERIODS_KEY = 'sip_ki_1b1_periods_v1';
const STORAGE_KI_ACTIVE_PERIOD_KEY = 'sip_ki_1b1_active_period_v1';
const STORAGE_STUNTING_PERIODS_KEY = 'sip_stunting_1b2_periods_v1';
const STORAGE_STUNTING_ACTIVE_PERIOD_KEY = 'sip_stunting_1b2_active_period_v1';
const STORAGE_IH_PERIODS_KEY = 'sip_ih_1b3_periods_v1';
const STORAGE_IH_ACTIVE_PERIOD_KEY = 'sip_ih_1b3_active_period_v1';
const STORAGE_IB_PERIODS_KEY = 'sip_ib_1b4_periods_v1';
const STORAGE_IB_ACTIVE_PERIOD_KEY = 'sip_ib_1b4_active_period_v1';
const STORAGE_BBL_PERIODS_KEY = 'sip_bbl_1b5_periods_v1';
const STORAGE_BBL_ACTIVE_PERIOD_KEY = 'sip_bbl_1b5_active_period_v1';
const STORAGE_BALITA_PERIODS_KEY = 'sip_balita_1b6_periods_v1';
const STORAGE_BALITA_ACTIVE_PERIOD_KEY = 'sip_balita_1b6_active_period_v1';
const STORAGE_PDD_PERIODS_KEY = 'sip_pdd_1b7_periods_v1';
const STORAGE_PDD_ACTIVE_PERIOD_KEY = 'sip_pdd_1b7_active_period_v1';
const STORAGE_U1559_PERIODS_KEY = 'sip_u1559_1b8_periods_v1';
const STORAGE_U1559_ACTIVE_PERIOD_KEY = 'sip_u1559_1b8_active_period_v1';
const STORAGE_U60_PERIODS_KEY = 'sip_u60_1b9_periods_v1';
const STORAGE_U60_ACTIVE_PERIOD_KEY = 'sip_u60_1b9_active_period_v1';
const STORAGE_HT_PERIODS_KEY = 'sip_ht_1b10_periods_v1';
const STORAGE_HT_ACTIVE_PERIOD_KEY = 'sip_ht_1b10_active_period_v1';
const STORAGE_DM_PERIODS_KEY = 'sip_dm_1b11_periods_v1';
const STORAGE_DM_ACTIVE_PERIOD_KEY = 'sip_dm_1b11_active_period_v1';
const STORAGE_ODGJ_PERIODS_KEY = 'sip_odgj_1b12_periods_v1';
const STORAGE_ODGJ_ACTIVE_PERIOD_KEY = 'sip_odgj_1b12_active_period_v1';
const STORAGE_TBC_PERIODS_KEY = 'sip_tbc_1b13_periods_v1';
const STORAGE_TBC_ACTIVE_PERIOD_KEY = 'sip_tbc_1b13_active_period_v1';
const STORAGE_PERIODS_KEY = 'sip_hiv_1b14_periods_v1';
const STORAGE_ACTIVE_PERIOD_KEY = 'sip_hiv_1b14_active_period_v1';
const STORAGE_HEADER_KEY = 'sip_hiv_1b14_header_v1';

const HIV_FORMAT_OPTIONS: { id: ReportFormatId; label: string; desc: string }[] = [
  {
    id: 'format1',
    label: '1. Data Pendukung Pembilang',
    desc: 'Edukasi, Skrining & Jumlah per Fasyankes/Kecamatan',
  },
  {
    id: 'format2',
    label: '2. Sumber Data (Rekap)',
    desc: 'Rekapitulasi Jumlah Orang Beresiko HIV per Kecamatan',
  },
  {
    id: 'format3',
    label: '3. Proporsi Terlayani',
    desc: 'Perbandingan Sasaran, Terlayani & Persentase Capaian',
  },
  {
    id: 'format4',
    label: '4. Rincian Pelayanan',
    desc: 'Kelompok Resiko, Status & Jenis Pelayanan (KT / PDP)',
  },
];

const DM_FORMAT_OPTIONS: { id: DmFormatId; label: string; desc: string }[] = [
  {
    id: 'dm_format1',
    label: '1. Data Pendukung Pembilang (IKK 1.b.11)',
    desc: 'Pemeriksaan Klinis, Penunjang, Terapi Non & Farmakologi',
  },
  {
    id: 'dm_format2',
    label: '2. Estimasi & Penduduk ≥ 15 Thn (IKK 1.b.8)',
    desc: 'Jumlah Penduduk ≥ 15 Tahun & Estimasi Penderita DM',
  },
];

const TBC_FORMAT_OPTIONS: { id: TbcFormatId; label: string; desc: string }[] = [
  {
    id: 'tbc_format1',
    label: '1. Data Pendukung Pembilang (IKK 1.b.13)',
    desc: 'Pemeriksaan Klinis, Penunjang & Edukasi Terduga TBC',
  },
  {
    id: 'tbc_format2',
    label: '2. Sumber Data Perkiraan Terduga',
    desc: 'Jumlah Perkiraan Orang Terduga Tuberkulosis per Wilayah',
  },
  {
    id: 'tbc_format3',
    label: '3. Rincian Terduga Tuberkulosis',
    desc: 'Daftar Individu Terduga TBC, RS/Puskesmas & Jenis Pelayanan',
  },
];

const ODGJ_FORMAT_OPTIONS: { id: OdgjFormatId; label: string; desc: string }[] = [
  {
    id: 'odgj_format1',
    label: '1. Data Pendukung Pembilang',
    desc: 'Pemeriksaan Jiwa, Tata Laksana, Edukasi & Pel. Berkelanjutan',
  },
  {
    id: 'odgj_format2',
    label: '2. Proyeksi ODGJ Berat (Penyebut)',
    desc: 'Jumlah Penderita ODGJ Berat Berdasarkan Proyeksi per Fasyankes',
  },
  {
    id: 'odgj_format3',
    label: '3. Rincian Pelayanan ODGJ Berat',
    desc: 'Daftar Individu ODGJ Berat, Puskesmas & Jenis Pelayanan',
  },
];

const IB_FORMAT_OPTIONS: { id: IbuBersalinFormatId; label: string; desc: string }[] = [
  {
    id: 'ib_pembilang',
    label: '1. Data Pendukung Pembilang (Persalinan)',
    desc: 'Persalinan Normal, Persalinan Komplikasi & Jumlah per Fasyankes',
  },
  {
    id: 'ib_penyebut',
    label: '2. Data Pendukung Penyebut (Sasaran)',
    desc: 'Jumlah Sasaran Ibu Bersalin per Kecamatan & RS/Puskesmas',
  },
];

const STUNTING_FORMAT_OPTIONS: { id: StuntingFormatId; label: string; desc: string }[] = [
  {
    id: 'stunting_rekap',
    label: '1. Format Data Pendukung (Rekap)',
    desc: 'Balita PB/TB < -2 SD, Balita Diukur & Prevalensi Stunting (%)',
  },
  {
    id: 'stunting_sumber',
    label: '2. Sumber Data (Rincian e-PPGBM)',
    desc: 'Desa/Kel, Laki-laki, Perempuan, Sangat Pendek, Pendek & Normal',
  },
];

const BALITA_FORMAT_OPTIONS: { id: BalitaFormatId; label: string; desc: string }[] = [
  {
    id: 'balita_rekap',
    label: '1. Format Data Pendukung (Rekap)',
    desc: 'Jumlah Balita Dilayani Standar, Sasaran Balita & Capaian (%)',
  },
  {
    id: 'balita_rincian',
    label: '2. Format Rincian Data (Per Kelompok Usia)',
    desc: 'Rincian Usia 12-23, 24-35 & 36-59 Bulan serta Total Sasaran',
  },
];

const PDD_FORMAT_OPTIONS: { id: PendidikanDasarFormatId; label: string; desc: string }[] = [
  {
    id: 'pdd_rekap',
    label: '1. Format Data Pendukung (Rekap)',
    desc: 'Anak Usia Pendidikan Dasar Dilayani, Sasaran & Capaian (%)',
  },
  {
    id: 'pdd_rincian',
    label: '2. Format Rincian Data (Per Lokasi)',
    desc: 'Di Sekolah/Madrasah/Ponpes vs Di Panti/LKSA, Lapas & Posyandu Remaja',
  },
];

const HT_FORMAT_OPTIONS: { id: HipertensiFormatId; label: string; desc: string }[] = [
  {
    id: 'ht_pembilang',
    label: '1. Data Pendukung Pembilang (IKK 1.b.10)',
    desc: 'Tekanan Darah, Edukasi, Farmakologi & Konseling Kepatuhan',
  },
  {
    id: 'ht_penyebut',
    label: '2. Data Pendukung Penyebut (IKK 1.b.8)',
    desc: 'Penduduk ≥ 15 Tahun & Estimasi Jumlah Penderita Hipertensi',
  },
];

function AuthenticatedWorkspace({
  userProfile,
  onLogout,
}: {
  userProfile: AppUserProfile;
  onLogout: () => Promise<void>;
}) {
  const isAdmin = userProfile.role === 'admin';
  const [activeModule, setActiveModule] = useState<ReportModule>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MODULE_KEY);
      if (saved && VALID_MODULES.includes(saved as ReportModule)) {
        return saved as ReportModule;
      }
    } catch {
      // ignore
    }
    return 'hiv';
  });

  // HIV Periods
  const [periods, setPeriods] = useState<ReportPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialPeriods();
  });

  const [activePeriodId, setActivePeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_PERIOD_KEY) || 'periode-2025';
    } catch {
      return 'periode-2025';
    }
  });

  // DM Periods
  const [dmPeriods, setDmPeriods] = useState<DmPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DM_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialDmPeriods();
  });

  const [activeDmPeriodId, setActiveDmPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_DM_ACTIVE_PERIOD_KEY) || 'dm-periode-2025';
    } catch {
      return 'dm-periode-2025';
    }
  });

  // TBC Periods
  const [tbcPeriods, setTbcPeriods] = useState<TbcPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TBC_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialTbcPeriods();
  });

  const [activeTbcPeriodId, setActiveTbcPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_TBC_ACTIVE_PERIOD_KEY) || 'tbc-periode-2025';
    } catch {
      return 'tbc-periode-2025';
    }
  });

  // ODGJ Periods
  const [odgjPeriods, setOdgjPeriods] = useState<OdgjPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ODGJ_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialOdgjPeriods();
  });

  const [activeOdgjPeriodId, setActiveOdgjPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ODGJ_ACTIVE_PERIOD_KEY) || 'odgj-periode-2025';
    } catch {
      return 'odgj-periode-2025';
    }
  });

  // Bayi Baru Lahir Periods
  const [bblPeriods, setBblPeriods] = useState<BblPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BBL_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialBblPeriods();
  });

  const [activeBblPeriodId, setActiveBblPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_BBL_ACTIVE_PERIOD_KEY) || 'bbl-periode-2025';
    } catch {
      return 'bbl-periode-2025';
    }
  });

  // Ibu Bersalin Periods
  const [ibPeriods, setIbPeriods] = useState<IbuBersalinPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_IB_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialIbuBersalinPeriods();
  });

  const [activeIbPeriodId, setActiveIbPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_IB_ACTIVE_PERIOD_KEY) || 'ib-periode-2025';
    } catch {
      return 'ib-periode-2025';
    }
  });

  // Kematian Ibu Periods (1.b.1)
  const [kiPeriods, setKiPeriods] = useState<SimpleIkkPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KI_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialKematianIbuPeriods();
  });

  const [activeKiPeriodId, setActiveKiPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KI_ACTIVE_PERIOD_KEY) || 'ki-periode-2025';
    } catch {
      return 'ki-periode-2025';
    }
  });

  // Stunting Periods (1.b.2)
  const [stuntingPeriods, setStuntingPeriods] = useState<StuntingPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STUNTING_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialStuntingPeriods();
  });

  const [activeStuntingPeriodId, setActiveStuntingPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_STUNTING_ACTIVE_PERIOD_KEY) || 'stunting-periode-2025';
    } catch {
      return 'stunting-periode-2025';
    }
  });

  // Ibu Hamil Periods (1.b.3)
  const [ihPeriods, setIhPeriods] = useState<SimpleIkkPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_IH_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialIbuHamilPeriods();
  });

  const [activeIhPeriodId, setActiveIhPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_IH_ACTIVE_PERIOD_KEY) || 'ih-periode-2025';
    } catch {
      return 'ih-periode-2025';
    }
  });

  // Balita Periods (1.b.6)
  const [balitaPeriods, setBalitaPeriods] = useState<BalitaPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BALITA_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialBalitaPeriods();
  });

  const [activeBalitaPeriodId, setActiveBalitaPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_BALITA_ACTIVE_PERIOD_KEY) || 'balita-periode-2025';
    } catch {
      return 'balita-periode-2025';
    }
  });

  // Pendidikan Dasar Periods (1.b.7)
  const [pddPeriods, setPddPeriods] = useState<PendidikanDasarPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PDD_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialPendidikanDasarPeriods();
  });

  const [activePddPeriodId, setActivePddPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_PDD_ACTIVE_PERIOD_KEY) || 'pdd-periode-2025';
    } catch {
      return 'pdd-periode-2025';
    }
  });

  // Usia 15-59 Tahun Periods (1.b.8)
  const [u1559Periods, setU1559Periods] = useState<Usia1559Period[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_U1559_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialUsia1559Periods();
  });

  const [activeU1559PeriodId, setActiveU1559PeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_U1559_ACTIVE_PERIOD_KEY) || 'u1559-periode-2025';
    } catch {
      return 'u1559-periode-2025';
    }
  });

  // Usia >= 60 Tahun Periods (1.b.9)
  const [u60Periods, setU60Periods] = useState<SimpleIkkPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_U60_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialUsia60Periods();
  });

  const [activeU60PeriodId, setActiveU60PeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_U60_ACTIVE_PERIOD_KEY) || 'u60-periode-2025';
    } catch {
      return 'u60-periode-2025';
    }
  });

  // Hipertensi Periods (1.b.10)
  const [htPeriods, setHtPeriods] = useState<HipertensiPeriod[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HT_PERIODS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return createInitialHipertensiPeriods();
  });

  const [activeHtPeriodId, setActiveHtPeriodId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_HT_ACTIVE_PERIOD_KEY) || 'ht-periode-2025';
    } catch {
      return 'ht-periode-2025';
    }
  });

  const [headerSettings, setHeaderSettings] = useState<ReportHeaderSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HEADER_KEY);
      if (saved) return { ...DEFAULT_HEADER_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // Fallback
    }
    return DEFAULT_HEADER_SETTINGS;
  });

  const [activeTab, setActiveTab] = useState<AppTab>('laporan');
  const [selectedStuntingFormat, setSelectedStuntingFormat] =
    useState<StuntingFormatId>('stunting_rekap');
  const [selectedIbFormat, setSelectedIbFormat] = useState<IbuBersalinFormatId>('ib_pembilang');
  const [selectedBalitaFormat, setSelectedBalitaFormat] =
    useState<BalitaFormatId>('balita_rekap');
  const [selectedPddFormat, setSelectedPddFormat] =
    useState<PendidikanDasarFormatId>('pdd_rekap');
  const [selectedHtFormat, setSelectedHtFormat] = useState<HipertensiFormatId>('ht_pembilang');
  const [selectedDmFormat, setSelectedDmFormat] = useState<DmFormatId>('dm_format1');
  const [selectedOdgjFormat, setSelectedOdgjFormat] = useState<OdgjFormatId>('odgj_format1');
  const [selectedTbcFormat, setSelectedTbcFormat] = useState<TbcFormatId>('tbc_format1');
  const [selectedHivFormat, setSelectedHivFormat] = useState<ReportFormatId>('format1');
  const [newYearModalOpen, setNewYearModalOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState<number>(2026);
  const [cloneStructure, setCloneStructure] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [confirmNextPw, setConfirmNextPw] = useState('');
  const [showOwnPw, setShowOwnPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    if (!isAdmin && activeTab === 'manajemen_user') {
      setActiveTab('laporan');
    }
  }, [isAdmin, activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MODULE_KEY, activeModule);
    } catch {
      // ignore
    }
  }, [activeModule]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PERIODS_KEY, JSON.stringify(periods));
    } catch {
      // ignore
    }
  }, [periods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_PERIOD_KEY, activePeriodId);
    } catch {
      // ignore
    }
  }, [activePeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DM_PERIODS_KEY, JSON.stringify(dmPeriods));
    } catch {
      // ignore
    }
  }, [dmPeriods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DM_ACTIVE_PERIOD_KEY, activeDmPeriodId);
    } catch {
      // ignore
    }
  }, [activeDmPeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TBC_PERIODS_KEY, JSON.stringify(tbcPeriods));
    } catch {
      // ignore
    }
  }, [tbcPeriods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TBC_ACTIVE_PERIOD_KEY, activeTbcPeriodId);
    } catch {
      // ignore
    }
  }, [activeTbcPeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ODGJ_PERIODS_KEY, JSON.stringify(odgjPeriods));
    } catch {
      // ignore
    }
  }, [odgjPeriods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ODGJ_ACTIVE_PERIOD_KEY, activeOdgjPeriodId);
    } catch {
      // ignore
    }
  }, [activeOdgjPeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BBL_PERIODS_KEY, JSON.stringify(bblPeriods));
    } catch {
      // ignore
    }
  }, [bblPeriods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BBL_ACTIVE_PERIOD_KEY, activeBblPeriodId);
    } catch {
      // ignore
    }
  }, [activeBblPeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_IB_PERIODS_KEY, JSON.stringify(ibPeriods));
    } catch {
      // ignore
    }
  }, [ibPeriods]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_IB_ACTIVE_PERIOD_KEY, activeIbPeriodId);
    } catch {
      // ignore
    }
  }, [activeIbPeriodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KI_PERIODS_KEY, JSON.stringify(kiPeriods));
      localStorage.setItem(STORAGE_KI_ACTIVE_PERIOD_KEY, activeKiPeriodId);
      localStorage.setItem(STORAGE_STUNTING_PERIODS_KEY, JSON.stringify(stuntingPeriods));
      localStorage.setItem(STORAGE_STUNTING_ACTIVE_PERIOD_KEY, activeStuntingPeriodId);
      localStorage.setItem(STORAGE_IH_PERIODS_KEY, JSON.stringify(ihPeriods));
      localStorage.setItem(STORAGE_IH_ACTIVE_PERIOD_KEY, activeIhPeriodId);
      localStorage.setItem(STORAGE_BALITA_PERIODS_KEY, JSON.stringify(balitaPeriods));
      localStorage.setItem(STORAGE_BALITA_ACTIVE_PERIOD_KEY, activeBalitaPeriodId);
      localStorage.setItem(STORAGE_PDD_PERIODS_KEY, JSON.stringify(pddPeriods));
      localStorage.setItem(STORAGE_PDD_ACTIVE_PERIOD_KEY, activePddPeriodId);
      localStorage.setItem(STORAGE_U1559_PERIODS_KEY, JSON.stringify(u1559Periods));
      localStorage.setItem(STORAGE_U1559_ACTIVE_PERIOD_KEY, activeU1559PeriodId);
      localStorage.setItem(STORAGE_U60_PERIODS_KEY, JSON.stringify(u60Periods));
      localStorage.setItem(STORAGE_U60_ACTIVE_PERIOD_KEY, activeU60PeriodId);
      localStorage.setItem(STORAGE_HT_PERIODS_KEY, JSON.stringify(htPeriods));
      localStorage.setItem(STORAGE_HT_ACTIVE_PERIOD_KEY, activeHtPeriodId);
    } catch {
      // ignore
    }
  }, [
    kiPeriods,
    activeKiPeriodId,
    stuntingPeriods,
    activeStuntingPeriodId,
    ihPeriods,
    activeIhPeriodId,
    balitaPeriods,
    activeBalitaPeriodId,
    pddPeriods,
    activePddPeriodId,
    u1559Periods,
    activeU1559PeriodId,
    u60Periods,
    activeU60PeriodId,
    htPeriods,
    activeHtPeriodId,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HEADER_KEY, JSON.stringify(headerSettings));
    } catch {
      // ignore
    }
  }, [headerSettings]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const activeKiPeriod = useMemo(
    () => kiPeriods.find((p) => p.id === activeKiPeriodId) || kiPeriods[0],
    [kiPeriods, activeKiPeriodId]
  );

  const activeStuntingPeriod = useMemo(
    () => stuntingPeriods.find((p) => p.id === activeStuntingPeriodId) || stuntingPeriods[0],
    [stuntingPeriods, activeStuntingPeriodId]
  );

  const activeIhPeriod = useMemo(
    () => ihPeriods.find((p) => p.id === activeIhPeriodId) || ihPeriods[0],
    [ihPeriods, activeIhPeriodId]
  );

  const activeBalitaPeriod = useMemo(
    () => balitaPeriods.find((p) => p.id === activeBalitaPeriodId) || balitaPeriods[0],
    [balitaPeriods, activeBalitaPeriodId]
  );

  const activePddPeriod = useMemo(
    () => pddPeriods.find((p) => p.id === activePddPeriodId) || pddPeriods[0],
    [pddPeriods, activePddPeriodId]
  );

  const activeU1559Period = useMemo(
    () => u1559Periods.find((p) => p.id === activeU1559PeriodId) || u1559Periods[0],
    [u1559Periods, activeU1559PeriodId]
  );

  const activeU60Period = useMemo(
    () => u60Periods.find((p) => p.id === activeU60PeriodId) || u60Periods[0],
    [u60Periods, activeU60PeriodId]
  );

  const activeHtPeriod = useMemo(
    () => htPeriods.find((p) => p.id === activeHtPeriodId) || htPeriods[0],
    [htPeriods, activeHtPeriodId]
  );

  const activeHivPeriod = useMemo(() => {
    return periods.find((p) => p.id === activePeriodId) || periods[0];
  }, [periods, activePeriodId]);

  const activeDmPeriod = useMemo(() => {
    return dmPeriods.find((p) => p.id === activeDmPeriodId) || dmPeriods[0];
  }, [dmPeriods, activeDmPeriodId]);

  const activeTbcPeriod = useMemo(() => {
    return tbcPeriods.find((p) => p.id === activeTbcPeriodId) || tbcPeriods[0];
  }, [tbcPeriods, activeTbcPeriodId]);

  const activeOdgjPeriod = useMemo(() => {
    return odgjPeriods.find((p) => p.id === activeOdgjPeriodId) || odgjPeriods[0];
  }, [odgjPeriods, activeOdgjPeriodId]);

  const activeBblPeriod = useMemo(() => {
    return bblPeriods.find((p) => p.id === activeBblPeriodId) || bblPeriods[0];
  }, [bblPeriods, activeBblPeriodId]);

  const activeIbPeriod = useMemo(() => {
    return ibPeriods.find((p) => p.id === activeIbPeriodId) || ibPeriods[0];
  }, [ibPeriods, activeIbPeriodId]);

  const kiStats = useMemo(
    () => computeSimpleSummaryStats(activeKiPeriod?.records || [], KEMATIAN_IBU_CONFIG),
    [activeKiPeriod]
  );

  const stuntingStats = useMemo(
    () => computeStuntingSummaryStats(activeStuntingPeriod?.records || []),
    [activeStuntingPeriod]
  );

  const ihStats = useMemo(
    () => computeSimpleSummaryStats(activeIhPeriod?.records || [], IBU_HAMIL_CONFIG),
    [activeIhPeriod]
  );

  const balitaStats = useMemo(
    () => computeBalitaSummaryStats(activeBalitaPeriod?.records || []),
    [activeBalitaPeriod]
  );

  const pddStats = useMemo(
    () => computePddSummaryStats(activePddPeriod?.records || []),
    [activePddPeriod]
  );

  const u1559Stats = useMemo(
    () => computeUsia1559SummaryStats(activeU1559Period?.records || []),
    [activeU1559Period]
  );

  const u60Stats = useMemo(
    () => computeSimpleSummaryStats(activeU60Period?.records || [], USIA_60_CONFIG),
    [activeU60Period]
  );

  const htStats = useMemo(
    () => computeHipertensiSummaryStats(activeHtPeriod?.records || []),
    [activeHtPeriod]
  );

  const hivStats = useMemo(
    () => computeSummaryStats(activeHivPeriod?.records || []),
    [activeHivPeriod]
  );

  const dmStats = useMemo(
    () => computeDmSummaryStats(activeDmPeriod?.records || []),
    [activeDmPeriod]
  );

  const tbcStats = useMemo(
    () =>
      computeTbcSummaryStats(activeTbcPeriod?.records || [], activeTbcPeriod?.patients || []),
    [activeTbcPeriod]
  );

  const odgjStats = useMemo(
    () =>
      computeOdgjSummaryStats(activeOdgjPeriod?.records || [], activeOdgjPeriod?.patients || []),
    [activeOdgjPeriod]
  );

  const bblStats = useMemo(
    () => computeBblSummaryStats(activeBblPeriod?.records || []),
    [activeBblPeriod]
  );

  const ibStats = useMemo(
    () => computeIbuBersalinSummaryStats(activeIbPeriod?.records || []),
    [activeIbPeriod]
  );

  // HIV CRUD
  const updateActiveHivRecords = (updater: (prev: FacilityRecord[]) => FacilityRecord[]) => {
    if (!activeHivPeriod) return;
    setPeriods((prev) =>
      prev.map((p) =>
        p.id === activeHivPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateHivRecord = (record: FacilityRecord) => {
    updateActiveHivRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data HIV ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteHivRecord = (id: string) => {
    updateActiveHivRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes HIV dihapus.');
  };

  const handleImportHivJson = (importedRecords: FacilityRecord[]) => {
    updateActiveHivRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes HIV berhasil diimpor.`);
  };

  const handleExportHivJson = () => {
    if (!activeHivPeriod) return;
    const payload = {
      modul: 'HIV_IKK_1b14',
      tahun: activeHivPeriod.tahun,
      header: headerSettings,
      records: activeHivPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_HIV_IKK_1b14_${activeHivPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // DM CRUD
  const updateActiveDmRecords = (updater: (prev: DmFacilityRecord[]) => DmFacilityRecord[]) => {
    if (!activeDmPeriod) return;
    setDmPeriods((prev) =>
      prev.map((p) =>
        p.id === activeDmPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateDmRecord = (record: DmFacilityRecord) => {
    updateActiveDmRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data DM ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteDmRecord = (id: string) => {
    updateActiveDmRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes DM dihapus.');
  };

  const handleImportDmJson = (importedRecords: DmFacilityRecord[]) => {
    updateActiveDmRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes DM berhasil diimpor.`);
  };

  const handleExportDmJson = () => {
    if (!activeDmPeriod) return;
    const payload = {
      modul: 'DM_IKK_1b11',
      tahun: activeDmPeriod.tahun,
      header: headerSettings,
      records: activeDmPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_DM_IKK_1b11_${activeDmPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // TBC CRUD
  const updateActiveTbcPeriod = (updater: (prev: TbcPeriod) => TbcPeriod) => {
    if (!activeTbcPeriod) return;
    setTbcPeriods((prev) =>
      prev.map((p) =>
        p.id === activeTbcPeriod.id
          ? { ...updater(p), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateTbcFacility = (record: TbcFacilityRecord) => {
    updateActiveTbcPeriod((p) => {
      const exists = p.records.some((r) => r.id === record.id);
      return {
        ...p,
        records: exists ? p.records.map((r) => (r.id === record.id ? record : r)) : [...p.records, record],
      };
    });
    showToast(`Data TBC ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteTbcFacility = (id: string) => {
    updateActiveTbcPeriod((p) => ({
      ...p,
      records: p.records.filter((r) => r.id !== id),
    }));
    showToast('Data fasyankes TBC dihapus.');
  };

  const handleAddOrUpdateTbcPatient = (patient: TbcPatientRecord) => {
    updateActiveTbcPeriod((p) => {
      const exists = p.patients.some((pt) => pt.id === patient.id);
      return {
        ...p,
        patients: exists
          ? p.patients.map((pt) => (pt.id === patient.id ? patient : pt))
          : [...p.patients, patient],
      };
    });
    showToast(`Data pasien ${patient.nama} berhasil disimpan.`);
  };

  const handleDeleteTbcPatient = (id: string) => {
    updateActiveTbcPeriod((p) => ({
      ...p,
      patients: p.patients.filter((pt) => pt.id !== id),
    }));
    showToast('Data rincian pasien TBC dihapus.');
  };

  const handleImportTbcJson = (payload: {
    records?: TbcFacilityRecord[];
    patients?: TbcPatientRecord[];
  }) => {
    updateActiveTbcPeriod((p) => ({
      ...p,
      records: payload.records ?? p.records,
      patients: payload.patients ?? p.patients,
    }));
    const countMsg = [
      payload.records ? `${payload.records.length} fasyankes` : '',
      payload.patients ? `${payload.patients.length} pasien` : '',
    ]
      .filter(Boolean)
      .join(' & ');
    showToast(`Data TBC (${countMsg}) berhasil diimpor.`);
  };

  const handleExportTbcJson = () => {
    if (!activeTbcPeriod) return;
    const payload = {
      modul: 'TBC_IKK_1b13',
      tahun: activeTbcPeriod.tahun,
      header: headerSettings,
      records: activeTbcPeriod.records,
      patients: activeTbcPeriod.patients,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_TBC_IKK_1b13_${activeTbcPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ODGJ CRUD
  const updateActiveOdgjPeriod = (updater: (prev: OdgjPeriod) => OdgjPeriod) => {
    if (!activeOdgjPeriod) return;
    setOdgjPeriods((prev) =>
      prev.map((p) =>
        p.id === activeOdgjPeriod.id
          ? { ...updater(p), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateOdgjFacility = (record: OdgjFacilityRecord) => {
    updateActiveOdgjPeriod((p) => {
      const exists = p.records.some((r) => r.id === record.id);
      return {
        ...p,
        records: exists ? p.records.map((r) => (r.id === record.id ? record : r)) : [...p.records, record],
      };
    });
    showToast(`Data ODGJ ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteOdgjFacility = (id: string) => {
    updateActiveOdgjPeriod((p) => ({
      ...p,
      records: p.records.filter((r) => r.id !== id),
    }));
    showToast('Data fasyankes ODGJ dihapus.');
  };

  const handleAddOrUpdateOdgjPatient = (patient: OdgjPatientRecord) => {
    updateActiveOdgjPeriod((p) => {
      const exists = p.patients.some((pt) => pt.id === patient.id);
      return {
        ...p,
        patients: exists
          ? p.patients.map((pt) => (pt.id === patient.id ? patient : pt))
          : [...p.patients, patient],
      };
    });
    showToast(`Data pasien ${patient.nama} berhasil disimpan.`);
  };

  const handleDeleteOdgjPatient = (id: string) => {
    updateActiveOdgjPeriod((p) => ({
      ...p,
      patients: p.patients.filter((pt) => pt.id !== id),
    }));
    showToast('Data rincian pasien ODGJ dihapus.');
  };

  const handleImportOdgjJson = (payload: {
    records?: OdgjFacilityRecord[];
    patients?: OdgjPatientRecord[];
  }) => {
    updateActiveOdgjPeriod((p) => ({
      ...p,
      records: payload.records ?? p.records,
      patients: payload.patients ?? p.patients,
    }));
    const countMsg = [
      payload.records ? `${payload.records.length} fasyankes` : '',
      payload.patients ? `${payload.patients.length} pasien` : '',
    ]
      .filter(Boolean)
      .join(' & ');
    showToast(`Data ODGJ (${countMsg}) berhasil diimpor.`);
  };

  const handleExportOdgjJson = () => {
    if (!activeOdgjPeriod) return;
    const payload = {
      modul: 'ODGJ_IKK_1b12',
      tahun: activeOdgjPeriod.tahun,
      header: headerSettings,
      records: activeOdgjPeriod.records,
      patients: activeOdgjPeriod.patients,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_ODGJ_IKK_1b12_${activeOdgjPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Bayi Baru Lahir CRUD
  const updateActiveBblRecords = (updater: (prev: BblFacilityRecord[]) => BblFacilityRecord[]) => {
    if (!activeBblPeriod) return;
    setBblPeriods((prev) =>
      prev.map((p) =>
        p.id === activeBblPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateBblRecord = (record: BblFacilityRecord) => {
    updateActiveBblRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Bayi Baru Lahir ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteBblRecord = (id: string) => {
    updateActiveBblRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Bayi Baru Lahir dihapus.');
  };

  const handleImportBblJson = (importedRecords: BblFacilityRecord[]) => {
    updateActiveBblRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Bayi Baru Lahir berhasil diimpor.`);
  };

  const handleExportBblJson = () => {
    if (!activeBblPeriod) return;
    const payload = {
      modul: 'BBL_IKK_1b5',
      tahun: activeBblPeriod.tahun,
      header: headerSettings,
      records: activeBblPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Bayi_Baru_Lahir_IKK_1b5_${activeBblPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Ibu Bersalin CRUD
  const updateActiveIbRecords = (
    updater: (prev: IbuBersalinFacilityRecord[]) => IbuBersalinFacilityRecord[]
  ) => {
    if (!activeIbPeriod) return;
    setIbPeriods((prev) =>
      prev.map((p) =>
        p.id === activeIbPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateIbRecord = (record: IbuBersalinFacilityRecord) => {
    updateActiveIbRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Ibu Bersalin ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteIbRecord = (id: string) => {
    updateActiveIbRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Ibu Bersalin dihapus.');
  };

  const handleImportIbJson = (importedRecords: IbuBersalinFacilityRecord[]) => {
    updateActiveIbRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Ibu Bersalin berhasil diimpor.`);
  };

  const handleExportIbJson = () => {
    if (!activeIbPeriod) return;
    const payload = {
      modul: 'IBUBERSALIN_IKK_1b4',
      tahun: activeIbPeriod.tahun,
      header: headerSettings,
      records: activeIbPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Ibu_Bersalin_IKK_1b4_${activeIbPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Simple IKK CRUD helper (1.b.1, 1.b.3, 1.b.9)
  const makeSimpleIkkHandlers = (
    mod: 'kematianibu' | 'ibuhamil' | 'usia60',
    activePeriod: SimpleIkkPeriod | undefined,
    setter: React.Dispatch<React.SetStateAction<SimpleIkkPeriod[]>>
  ) => {
    const cfg = SIMPLE_IKK_CONFIGS[mod];
    const updateRecords = (updater: (prev: SimpleIkkRecord[]) => SimpleIkkRecord[]) => {
      if (!activePeriod) return;
      setter((prev) =>
        prev.map((p) =>
          p.id === activePeriod.id
            ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
            : p
        )
      );
    };
    return {
      onAddOrUpdate: (record: SimpleIkkRecord) => {
        updateRecords((prev) => {
          const exists = prev.some((r) => r.id === record.id);
          return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
        });
        showToast(`Data ${cfg.shortLabel} ${record.fasyankes} berhasil disimpan.`);
      },
      onDelete: (id: string) => {
        updateRecords((prev) => prev.filter((r) => r.id !== id));
        showToast(`Data fasyankes ${cfg.shortLabel} dihapus.`);
      },
      onImportJson: (importedRecords: SimpleIkkRecord[]) => {
        updateRecords(() => importedRecords);
        showToast(`${importedRecords.length} data ${cfg.shortLabel} berhasil diimpor.`);
      },
      onExportJson: () => {
        if (!activePeriod) return;
        const payload = {
          modul: cfg.backupPrefix,
          tahun: activePeriod.tahun,
          header: headerSettings,
          records: activePeriod.records,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Backup_${cfg.backupPrefix}_${activePeriod.tahun}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      },
    };
  };

  const kiHandlers = makeSimpleIkkHandlers('kematianibu', activeKiPeriod, setKiPeriods);
  const ihHandlers = makeSimpleIkkHandlers('ibuhamil', activeIhPeriod, setIhPeriods);
  const u60Handlers = makeSimpleIkkHandlers('usia60', activeU60Period, setU60Periods);

  // Stunting CRUD (1.b.2)
  const updateActiveStuntingRecords = (
    updater: (prev: StuntingFacilityRecord[]) => StuntingFacilityRecord[]
  ) => {
    if (!activeStuntingPeriod) return;
    setStuntingPeriods((prev) =>
      prev.map((p) =>
        p.id === activeStuntingPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateStuntingRecord = (record: StuntingFacilityRecord) => {
    updateActiveStuntingRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Stunting ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteStuntingRecord = (id: string) => {
    updateActiveStuntingRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Stunting dihapus.');
  };

  const handleImportStuntingJson = (importedRecords: StuntingFacilityRecord[]) => {
    updateActiveStuntingRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Stunting berhasil diimpor.`);
  };

  const handleExportStuntingJson = () => {
    if (!activeStuntingPeriod) return;
    const payload = {
      modul: 'STUNTING_IKK_1b2',
      tahun: activeStuntingPeriod.tahun,
      header: headerSettings,
      records: activeStuntingPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Stunting_IKK_1b2_${activeStuntingPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Balita CRUD (1.b.6)
  const updateActiveBalitaRecords = (
    updater: (prev: BalitaFacilityRecord[]) => BalitaFacilityRecord[]
  ) => {
    if (!activeBalitaPeriod) return;
    setBalitaPeriods((prev) =>
      prev.map((p) =>
        p.id === activeBalitaPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateBalitaRecord = (record: BalitaFacilityRecord) => {
    updateActiveBalitaRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Balita ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteBalitaRecord = (id: string) => {
    updateActiveBalitaRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Balita dihapus.');
  };

  const handleImportBalitaJson = (importedRecords: BalitaFacilityRecord[]) => {
    updateActiveBalitaRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Balita berhasil diimpor.`);
  };

  const handleExportBalitaJson = () => {
    if (!activeBalitaPeriod) return;
    const payload = {
      modul: 'BALITA_IKK_1b6',
      tahun: activeBalitaPeriod.tahun,
      header: headerSettings,
      records: activeBalitaPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Balita_IKK_1b6_${activeBalitaPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Pendidikan Dasar CRUD (1.b.7)
  const updateActivePddRecords = (
    updater: (prev: PendidikanDasarFacilityRecord[]) => PendidikanDasarFacilityRecord[]
  ) => {
    if (!activePddPeriod) return;
    setPddPeriods((prev) =>
      prev.map((p) =>
        p.id === activePddPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdatePddRecord = (record: PendidikanDasarFacilityRecord) => {
    updateActivePddRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Usia Pendidikan Dasar ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeletePddRecord = (id: string) => {
    updateActivePddRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Usia Pendidikan Dasar dihapus.');
  };

  const handleImportPddJson = (importedRecords: PendidikanDasarFacilityRecord[]) => {
    updateActivePddRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Usia Pendidikan Dasar berhasil diimpor.`);
  };

  const handleExportPddJson = () => {
    if (!activePddPeriod) return;
    const payload = {
      modul: 'PENDIDIKAN_DASAR_IKK_1b7',
      tahun: activePddPeriod.tahun,
      header: headerSettings,
      records: activePddPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Pendidikan_Dasar_IKK_1b7_${activePddPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Usia 15-59 CRUD (1.b.8)
  const updateActiveU1559Records = (
    updater: (prev: Usia1559FacilityRecord[]) => Usia1559FacilityRecord[]
  ) => {
    if (!activeU1559Period) return;
    setU1559Periods((prev) =>
      prev.map((p) =>
        p.id === activeU1559Period.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateU1559Record = (record: Usia1559FacilityRecord) => {
    updateActiveU1559Records((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Usia 15-59 Thn ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteU1559Record = (id: string) => {
    updateActiveU1559Records((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Usia 15-59 Tahun dihapus.');
  };

  const handleImportU1559Json = (importedRecords: Usia1559FacilityRecord[]) => {
    updateActiveU1559Records(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Usia 15-59 Tahun berhasil diimpor.`);
  };

  const handleExportU1559Json = () => {
    if (!activeU1559Period) return;
    const payload = {
      modul: 'USIA_1559_IKK_1b8',
      tahun: activeU1559Period.tahun,
      header: headerSettings,
      records: activeU1559Period.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Usia_15_59_IKK_1b8_${activeU1559Period.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Hipertensi CRUD (1.b.10)
  const updateActiveHtRecords = (
    updater: (prev: HipertensiFacilityRecord[]) => HipertensiFacilityRecord[]
  ) => {
    if (!activeHtPeriod) return;
    setHtPeriods((prev) =>
      prev.map((p) =>
        p.id === activeHtPeriod.id
          ? { ...p, records: updater(p.records), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleAddOrUpdateHtRecord = (record: HipertensiFacilityRecord) => {
    updateActiveHtRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists ? prev.map((r) => (r.id === record.id ? record : r)) : [...prev, record];
    });
    showToast(`Data Hipertensi ${record.fasyankes} berhasil disimpan.`);
  };

  const handleDeleteHtRecord = (id: string) => {
    updateActiveHtRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Data fasyankes Hipertensi dihapus.');
  };

  const handleImportHtJson = (importedRecords: HipertensiFacilityRecord[]) => {
    updateActiveHtRecords(() => importedRecords);
    showToast(`${importedRecords.length} data fasyankes Hipertensi berhasil diimpor.`);
  };

  const handleExportHtJson = () => {
    if (!activeHtPeriod) return;
    const payload = {
      modul: 'HIPERTENSI_IKK_1b10',
      tahun: activeHtPeriod.tahun,
      header: headerSettings,
      records: activeHtPeriod.records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_Hipertensi_IKK_1b10_${activeHtPeriod.tahun}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreatePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    const yr = Math.max(2000, Math.min(2100, Math.floor(newYearInput || 2026)));

    if (activeModule === 'kematianibu' || activeModule === 'ibuhamil' || activeModule === 'usia60') {
      const targetPeriods =
        activeModule === 'kematianibu'
          ? kiPeriods
          : activeModule === 'ibuhamil'
            ? ihPeriods
            : u60Periods;
      const targetActive =
        activeModule === 'kematianibu'
          ? activeKiPeriod
          : activeModule === 'ibuhamil'
            ? activeIhPeriod
            : activeU60Period;
      const setTargetPeriods =
        activeModule === 'kematianibu'
          ? setKiPeriods
          : activeModule === 'ibuhamil'
            ? setIhPeriods
            : setU60Periods;
      const setTargetActiveId =
        activeModule === 'kematianibu'
          ? setActiveKiPeriodId
          : activeModule === 'ibuhamil'
            ? setActiveIhPeriodId
            : setActiveU60PeriodId;

      const existing = targetPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setTargetActiveId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = targetActive?.records || [];
      const newRecords: SimpleIkkRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `${activeModule}-periode-${yr}-${idx + 1}`,
            pembilang: 0,
            penyebut: 0,
            capaianOverride: undefined,
          }))
        : [];
      const created: SimpleIkkPeriod = {
        id: `${activeModule}-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setTargetPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setTargetActiveId(created.id);
    } else if (activeModule === 'stunting') {
      const existing = stuntingPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveStuntingPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeStuntingPeriod?.records || [];
      const newRecords: StuntingFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `stunting-periode-${yr}-${idx + 1}`,
            lakiLaki: 0,
            perempuan: 0,
            sangatPendek: 0,
            pendek: 0,
            normal: 0,
          }))
        : [];
      const created: StuntingPeriod = {
        id: `stunting-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setStuntingPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveStuntingPeriodId(created.id);
    } else if (activeModule === 'balita') {
      const existing = balitaPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveBalitaPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeBalitaPeriod?.records || [];
      const newRecords: BalitaFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `balita-periode-${yr}-${idx + 1}`,
            dilayani12_23: 0,
            dilayani24_35: 0,
            dilayani36_59: 0,
            sasaran12_23: 0,
            sasaran24_35: 0,
            sasaran36_59: 0,
          }))
        : [];
      const created: BalitaPeriod = {
        id: `balita-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setBalitaPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveBalitaPeriodId(created.id);
    } else if (activeModule === 'pendidikandasar') {
      const existing = pddPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActivePddPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activePddPeriod?.records || [];
      const newRecords: PendidikanDasarFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `pdd-periode-${yr}-${idx + 1}`,
            diSekolah: 0,
            diPanti: 0,
            sasaran: 0,
          }))
        : [];
      const created: PendidikanDasarPeriod = {
        id: `pdd-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setPddPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActivePddPeriodId(created.id);
    } else if (activeModule === 'usia1559') {
      const existing = u1559Periods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveU1559PeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeU1559Period?.records || [];
      const newRecords: Usia1559FacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `u1559-periode-${yr}-${idx + 1}`,
            jumlahFasyankes: 0,
            sasaranUsia1559: 0,
            capaianDisplay: undefined,
          }))
        : [];
      const created: Usia1559Period = {
        id: `u1559-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setU1559Periods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveU1559PeriodId(created.id);
    } else if (activeModule === 'hipertensi') {
      const existing = htPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveHtPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeHtPeriod?.records || [];
      const newRecords: HipertensiFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `ht-periode-${yr}-${idx + 1}`,
            pengukuranTekananDarah: 0,
            edukasiNonFarmakologi: 0,
            pelayananFarmakologi: 0,
            konselingKepatuhan: 0,
            jumlahFasyankes: 0,
            pendudukUsia15: 0,
            estimasiHipertensi: 0,
          }))
        : [];
      const created: HipertensiPeriod = {
        id: `ht-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setHtPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveHtPeriodId(created.id);
    } else if (activeModule === 'hiv') {
      const existing = periods.find((p) => p.tahun === yr);
      if (existing) {
        setActivePeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeHivPeriod?.records || [];
      const newRecords: FacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `periode-${yr}-${idx + 1}`,
            edukasi: 0,
            skrining: 0,
            jumlahTerlayani: 0,
            jumlahResiko: 0,
          }))
        : [];
      const created: ReportPeriod = {
        id: `periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActivePeriodId(created.id);
    } else if (activeModule === 'dm') {
      const existing = dmPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveDmPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeDmPeriod?.records || [];
      const newRecords: DmFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `dm-periode-${yr}-${idx + 1}`,
            pemeriksaanKlinis: 0,
            pemeriksaanPenunjang: 0,
            terapiNonFarmakologi: 0,
            terapiFarmakologi: 0,
            jumlahFasyankes: 0,
            pendudukUsia15: 0,
            estimasiDm: 0,
          }))
        : [];
      const created: DmPeriod = {
        id: `dm-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setDmPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveDmPeriodId(created.id);
    } else if (activeModule === 'tbc') {
      const existing = tbcPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveTbcPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeTbcPeriod?.records || [];
      const newRecords: TbcFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `tbc-periode-${yr}-${idx + 1}`,
            pemeriksaanKlinis: 0,
            pemeriksaanPenunjang: 0,
            edukasi: 0,
            jumlahFasyankes: 0,
            perkiraanTerduga: 0,
          }))
        : [];
      const created: TbcPeriod = {
        id: `tbc-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        patients: [],
        updatedAt: new Date().toISOString(),
      };
      setTbcPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveTbcPeriodId(created.id);
    } else if (activeModule === 'odgj') {
      const existing = odgjPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveOdgjPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeOdgjPeriod?.records || [];
      const newRecords: OdgjFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `odgj-periode-${yr}-${idx + 1}`,
            pemeriksaanKesehatanJiwa: 0,
            tataLaksana: 0,
            edukasi: 0,
            pelayananBerkelanjutan: 0,
            jumlahFasyankes: 0,
            proyeksi: 0,
          }))
        : [];
      const created: OdgjPeriod = {
        id: `odgj-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        patients: [],
        updatedAt: new Date().toISOString(),
      };
      setOdgjPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveOdgjPeriodId(created.id);
    } else if (activeModule === 'bbl') {
      const existing = bblPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveBblPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeBblPeriod?.records || [];
      const newRecords: BblFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `bbl-periode-${yr}-${idx + 1}`,
            jumlahDilayani: 0,
            jumlahSasaran: 0,
          }))
        : [];
      const created: BblPeriod = {
        id: `bbl-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setBblPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveBblPeriodId(created.id);
    } else {
      const existing = ibPeriods.find((p) => p.tahun === yr);
      if (existing) {
        setActiveIbPeriodId(existing.id);
        setNewYearModalOpen(false);
        return;
      }
      const sourceRecords = activeIbPeriod?.records || [];
      const newRecords: IbuBersalinFacilityRecord[] = cloneStructure
        ? sourceRecords.map((r, idx) => ({
            ...r,
            id: `ib-periode-${yr}-${idx + 1}`,
            persalinanNormal: 0,
            persalinanKomplikasi: 0,
            jumlahPelayanan: 0,
            sasaranIbuBersalin: 0,
          }))
        : [];
      const created: IbuBersalinPeriod = {
        id: `ib-periode-${yr}-${Date.now()}`,
        tahun: yr,
        label: `Tahun ${yr}`,
        records: newRecords,
        updatedAt: new Date().toISOString(),
      };
      setIbPeriods((prev) => [...prev, created].sort((a, b) => a.tahun - b.tahun));
      setActiveIbPeriodId(created.id);
    }

    setNewYearModalOpen(false);
    setActiveTab('data');
    showToast(`Periode Tahun ${yr} berhasil dibuat.`);
  };

  const handlePrint = () => {
    if (activeTab !== 'laporan') {
      setActiveTab('laporan');
      setTimeout(() => window.print(), 80);
    } else {
      window.print();
    }
  };

  const handleResetDefault = () => {
    const initialKi = createInitialKematianIbuPeriods();
    const initialStunting = createInitialStuntingPeriods();
    const initialIh = createInitialIbuHamilPeriods();
    const initialIb = createInitialIbuBersalinPeriods();
    const initialBbl = createInitialBblPeriods();
    const initialBalita = createInitialBalitaPeriods();
    const initialPdd = createInitialPendidikanDasarPeriods();
    const initialU1559 = createInitialUsia1559Periods();
    const initialU60 = createInitialUsia60Periods();
    const initialHt = createInitialHipertensiPeriods();
    const initialDm = createInitialDmPeriods();
    const initialOdgj = createInitialOdgjPeriods();
    const initialTbc = createInitialTbcPeriods();
    const initialHiv = createInitialPeriods();

    setKiPeriods(initialKi);
    setActiveKiPeriodId(initialKi[0].id);
    setStuntingPeriods(initialStunting);
    setActiveStuntingPeriodId(initialStunting[0].id);
    setIhPeriods(initialIh);
    setActiveIhPeriodId(initialIh[0].id);
    setIbPeriods(initialIb);
    setActiveIbPeriodId(initialIb[0].id);
    setBblPeriods(initialBbl);
    setActiveBblPeriodId(initialBbl[0].id);
    setBalitaPeriods(initialBalita);
    setActiveBalitaPeriodId(initialBalita[0].id);
    setPddPeriods(initialPdd);
    setActivePddPeriodId(initialPdd[0].id);
    setU1559Periods(initialU1559);
    setActiveU1559PeriodId(initialU1559[0].id);
    setU60Periods(initialU60);
    setActiveU60PeriodId(initialU60[0].id);
    setHtPeriods(initialHt);
    setActiveHtPeriodId(initialHt[0].id);
    setDmPeriods(initialDm);
    setActiveDmPeriodId(initialDm[0].id);
    setOdgjPeriods(initialOdgj);
    setActiveOdgjPeriodId(initialOdgj[0].id);
    setTbcPeriods(initialTbc);
    setActiveTbcPeriodId(initialTbc[0].id);
    setPeriods(initialHiv);
    setActivePeriodId(initialHiv[0].id);
    setHeaderSettings(DEFAULT_HEADER_SETTINGS);
    showToast('Pengaturan dan data Kab. Serang 2025 dikembalikan ke bawaan.');
  };

  const periodMaps: Record<
    ReportModule,
    { list: { id: string; tahun: number }[]; activeId?: string; setActiveId: (id: string) => void }
  > = {
    kematianibu: {
      list: kiPeriods,
      activeId: activeKiPeriod?.id,
      setActiveId: setActiveKiPeriodId,
    },
    stunting: {
      list: stuntingPeriods,
      activeId: activeStuntingPeriod?.id,
      setActiveId: setActiveStuntingPeriodId,
    },
    ibuhamil: {
      list: ihPeriods,
      activeId: activeIhPeriod?.id,
      setActiveId: setActiveIhPeriodId,
    },
    ibubersalin: {
      list: ibPeriods,
      activeId: activeIbPeriod?.id,
      setActiveId: setActiveIbPeriodId,
    },
    bbl: {
      list: bblPeriods,
      activeId: activeBblPeriod?.id,
      setActiveId: setActiveBblPeriodId,
    },
    balita: {
      list: balitaPeriods,
      activeId: activeBalitaPeriod?.id,
      setActiveId: setActiveBalitaPeriodId,
    },
    pendidikandasar: {
      list: pddPeriods,
      activeId: activePddPeriod?.id,
      setActiveId: setActivePddPeriodId,
    },
    usia1559: {
      list: u1559Periods,
      activeId: activeU1559Period?.id,
      setActiveId: setActiveU1559PeriodId,
    },
    usia60: {
      list: u60Periods,
      activeId: activeU60Period?.id,
      setActiveId: setActiveU60PeriodId,
    },
    hipertensi: {
      list: htPeriods,
      activeId: activeHtPeriod?.id,
      setActiveId: setActiveHtPeriodId,
    },
    dm: {
      list: dmPeriods,
      activeId: activeDmPeriod?.id,
      setActiveId: setActiveDmPeriodId,
    },
    odgj: {
      list: odgjPeriods,
      activeId: activeOdgjPeriod?.id,
      setActiveId: setActiveOdgjPeriodId,
    },
    tbc: {
      list: tbcPeriods,
      activeId: activeTbcPeriod?.id,
      setActiveId: setActiveTbcPeriodId,
    },
    hiv: {
      list: periods,
      activeId: activeHivPeriod?.id,
      setActiveId: setActivePeriodId,
    },
  };

  const currentPeriodsList = periodMaps[activeModule].list;
  const currentPeriodId = periodMaps[activeModule].activeId;

  return (
    <div className="min-h-screen bg-sky-50 text-slate-900">
      {/* TOP BAR (Hidden on print) */}
      <header className="no-print sticky top-0 z-30 border-b border-sky-200 bg-sky-100/90 backdrop-blur-sm">
        <div className="border-b border-sky-200/80">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
            {/* Brand Wordmark + Module Switcher */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-sm font-bold tracking-tight text-sky-950 whitespace-nowrap shrink-0">
                SIP-IKK
              </span>
              <span className="text-sky-300 shrink-0">/</span>
              <select
                value={activeModule}
                onChange={(e) => setActiveModule(e.target.value as ReportModule)}
                aria-label="Pilih Jenis Indikator Laporan"
                className="w-full max-w-[220px] sm:max-w-[300px] rounded border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-sky-500 focus:outline-none"
              >
                <option value="kematianibu">1.b.1 — Kematian Ibu (IKK 1.b.1)</option>
                <option value="stunting">1.b.2 — Prevalensi Stunting (IKK 1.b.2)</option>
                <option value="ibuhamil">1.b.3 — Ibu Hamil (IKK 1.b.3)</option>
                <option value="ibubersalin">1.b.4 — Ibu Bersalin (IKK 1.b.4)</option>
                <option value="bbl">1.b.5 — Bayi Baru Lahir (IKK 1.b.5)</option>
                <option value="balita">1.b.6 — Pelayanan Balita (IKK 1.b.6)</option>
                <option value="pendidikandasar">1.b.7 — Usia Pendidikan Dasar (IKK 1.b.7)</option>
                <option value="usia1559">1.b.8 — Usia 15-59 Tahun (IKK 1.b.8)</option>
                <option value="usia60">1.b.9 — Usia ≥ 60 Tahun (IKK 1.b.9)</option>
                <option value="hipertensi">1.b.10 — Hipertensi (IKK 1.b.10)</option>
                <option value="dm">1.b.11 — Diabetes Melitus (IKK 1.b.11)</option>
                <option value="odgj">1.b.12 — Pelayanan ODGJ Berat (IKK 1.b.12)</option>
                <option value="tbc">1.b.13 — Pelayanan TBC (IKK 1.b.13)</option>
                <option value="hiv">1.b.14 — Pelayanan HIV (IKK 1.b.14)</option>
              </select>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden items-center gap-1 sm:flex">
                <select
                  value={currentPeriodId || ''}
                  onChange={(e) => periodMaps[activeModule].setActiveId(e.target.value)}
                  aria-label="Pilih Tahun Pelaporan"
                  className="rounded border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:outline-none"
                >
                  {currentPeriodsList.map((p) => (
                    <option key={p.id} value={p.id}>
                      Tahun {p.tahun}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const maxYr = Math.max(...currentPeriodsList.map((p) => p.tahun), 2025);
                    setNewYearInput(maxYr + 1);
                    setNewYearModalOpen(true);
                  }}
                  title="Tambah Tahun Pelaporan Baru"
                  className="rounded border border-sky-300 bg-white p-1.5 text-sky-800 hover:bg-sky-50 hover:text-sky-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak / PDF
              </button>

              <div className="h-5 w-px bg-sky-200" aria-hidden="true" />

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 md:flex">
                  <div className="text-right leading-tight">
                    <div className="max-w-[150px] truncate text-[11px] font-semibold text-slate-900">
                      {userProfile.displayName}
                    </div>
                    <div
                      className="max-w-[150px] truncate font-mono-num text-[10px] text-slate-600"
                      title={`@${userProfile.username}`}
                    >
                      @{userProfile.username}
                    </div>
                  </div>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      isAdmin
                        ? 'border-sky-600 bg-white text-sky-800'
                        : 'border-sky-300 bg-white text-slate-700'
                    }`}
                  >
                    {isAdmin ? 'Admin' : 'User'}
                  </span>
                </div>
                {!userProfile.isEnvManaged && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPw('');
                      setNextPw('');
                      setConfirmNextPw('');
                      setShowOwnPw(false);
                      setPwError('');
                      setPasswordModalOpen(true);
                    }}
                    title="Ubah Password Akun"
                    className="inline-flex items-center gap-1 rounded border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-slate-900 whitespace-nowrap"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Password</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  title={`Keluar (@${userProfile.username})`}
                  className="inline-flex items-center gap-1.5 rounded border border-sky-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-slate-900 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Navigation Menu Row */}
        <div className="bg-sky-50/90">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <nav className="flex flex-wrap items-center gap-x-7 gap-y-1">
              {(
                [
                  { id: 'laporan', label: 'Pratinjau Laporan' },
                  { id: 'data', label: 'Input & Kelola Data' },
                  { id: 'ringkasan', label: 'Ringkasan Capaian' },
                  { id: 'pengaturan', label: 'Kop & Tanda Tangan' },
                  ...(isAdmin
                    ? [{ id: 'manajemen_user' as AppTab, label: 'Manajemen User' }]
                    : []),
                ] as { id: AppTab; label: string }[]
              ).map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-2.5 whitespace-nowrap text-xs sm:text-[13px] font-semibold transition-colors ${
                      isActive ? 'text-sky-800' : 'text-slate-700 hover:text-sky-900'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-600" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* TOAST FEEDBACK */}
      {toastMsg && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="print-container mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* NEW MODULES: 1.b.1, 1.b.2, 1.b.3, 1.b.6, 1.b.7, 1.b.8, 1.b.9, 1.b.10 */}
        {activeTab === 'laporan' &&
          (activeModule === 'kematianibu' ||
            activeModule === 'ibuhamil' ||
            activeModule === 'usia60') &&
          (() => {
            const cfg = SIMPLE_IKK_CONFIGS[activeModule];
            const period =
              activeModule === 'kematianibu'
                ? activeKiPeriod
                : activeModule === 'ibuhamil'
                  ? activeIhPeriod
                  : activeU60Period;
            const stats =
              activeModule === 'kematianibu'
                ? kiStats
                : activeModule === 'ibuhamil'
                  ? ihStats
                  : u60Stats;
            if (!period) return null;
            return (
              <div className="space-y-4">
                <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="rounded border border-sky-600 bg-sky-50 px-3 py-1.5 text-left text-sky-900">
                      <div className="text-xs font-semibold">
                        Format Data Pendukung {cfg.boxLine2} ({cfg.ikkCode})
                      </div>
                      <div className="text-[11px] text-slate-600">{cfg.titleLines.join(' ')}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          exportSimpleIkkToCsv(period.records, period.tahun, headerSettings, cfg)
                        }
                        className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                        Ekspor Excel (CSV)
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                    <span>
                      Indikator:{' '}
                      <strong className="text-slate-800">
                        {cfg.shortLabel} ({cfg.ikkCode})
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      Periode: <strong className="text-slate-800">Tahun {period.tahun}</strong>
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">
                      {stats.jumlahKecamatan} Kecamatan / {stats.jumlahFasyankes} Fasyankes
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">
                      {cfg.pembilangShortLabel}:{' '}
                      <strong className="text-slate-800">
                        {formatAngkaDashboard(stats.totalPembilang)}
                      </strong>{' '}
                      / {cfg.penyebutShortLabel}:{' '}
                      <strong className="text-slate-800">
                        {formatAngkaDashboard(stats.totalPenyebut)}
                      </strong>{' '}
                      ({formatSimpleCapaian(stats.capaianPersen, cfg.capaianFormat, true)}%)
                    </span>
                  </div>
                </div>
                <SimpleIkkReportSheet
                  config={cfg}
                  records={period.records}
                  tahun={period.tahun}
                  header={headerSettings}
                />
              </div>
            );
          })()}

        {activeTab === 'laporan' && activeModule === 'stunting' && activeStuntingPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {STUNTING_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedStuntingFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedStuntingFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportStuntingToCsv(
                        selectedStuntingFormat,
                        activeStuntingPeriod.records,
                        activeStuntingPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator: <strong className="text-slate-800">Prevalensi Stunting (IKK 1.b.2)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode:{' '}
                  <strong className="text-slate-800">Tahun {activeStuntingPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {stuntingStats.jumlahKecamatan} Kecamatan / {stuntingStats.jumlahFasyankes} Puskesmas
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Stunting:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(stuntingStats.totalStunting)}
                  </strong>{' '}
                  / Diukur:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(stuntingStats.totalDiukur)}
                  </strong>{' '}
                  ({stuntingStats.prevalensiPersen.toFixed(2)}%)
                </span>
              </div>
            </div>
            <StuntingReportSheet
              format={selectedStuntingFormat}
              records={activeStuntingPeriod.records}
              tahun={activeStuntingPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'balita' && activeBalitaPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {BALITA_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedBalitaFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedBalitaFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportBalitaToCsv(
                        selectedBalitaFormat,
                        activeBalitaPeriod.records,
                        activeBalitaPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan Kesehatan Balita (IKK 1.b.6)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeBalitaPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {balitaStats.jumlahKecamatan} Kecamatan / {balitaStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Dilayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(balitaStats.totalDilayani)}
                  </strong>{' '}
                  / Sasaran{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(balitaStats.totalSasaran)}
                  </strong>{' '}
                  ({formatCapaianAngka(balitaStats.capaianPersen)}%)
                </span>
              </div>
            </div>
            <BalitaReportSheet
              format={selectedBalitaFormat}
              records={activeBalitaPeriod.records}
              tahun={activeBalitaPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'pendidikandasar' && activePddPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {PDD_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedPddFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedPddFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportPendidikanDasarToCsv(
                        selectedPddFormat,
                        activePddPeriod.records,
                        activePddPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">
                    Pelayanan Usia Pendidikan Dasar (IKK 1.b.7)
                  </strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activePddPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {pddStats.jumlahKecamatan} Kecamatan / {pddStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Dilayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(pddStats.totalDilayani)}
                  </strong>{' '}
                  / Sasaran{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(pddStats.totalSasaran)}
                  </strong>{' '}
                  ({formatCapaianAngka(pddStats.capaianPersen)}%)
                </span>
              </div>
            </div>
            <PendidikanDasarReportSheet
              format={selectedPddFormat}
              records={activePddPeriod.records}
              tahun={activePddPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'usia1559' && activeU1559Period && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="rounded border border-sky-600 bg-sky-50 px-3 py-1.5 text-left text-sky-900">
                  <div className="text-xs font-semibold">
                    Format Data Pendukung Pembilang / Penyebut (IKK 1.b.8)
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Persentase Orang Usia 15-59 Tahun Mendapatkan Skrining Kesehatan Sesuai Standar
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportUsia1559ToCsv(
                        activeU1559Period.records,
                        activeU1559Period.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan Usia 15-59 Tahun (IKK 1.b.8)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeU1559Period.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {u1559Stats.jumlahKecamatan} Kecamatan / {u1559Stats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Diskrining:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(u1559Stats.totalDilayani)}
                  </strong>{' '}
                  / Sasaran{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(u1559Stats.totalSasaran)}
                  </strong>{' '}
                  ({formatCapaianAngka(u1559Stats.capaianPersen)}%)
                </span>
              </div>
            </div>
            <Usia1559ReportSheet
              records={activeU1559Period.records}
              tahun={activeU1559Period.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'hipertensi' && activeHtPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {HT_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedHtFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedHtFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportHipertensiToCsv(
                        selectedHtFormat,
                        activeHtPeriod.records,
                        activeHtPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan Hipertensi (IKK 1.b.10)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeHtPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {htStats.jumlahKecamatan} Kecamatan / {htStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Dilayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(htStats.totalFasyankes)}
                  </strong>{' '}
                  / Estimasi{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(htStats.totalEstimasiHt)}
                  </strong>{' '}
                  ({formatCapaianAngka(htStats.cakupanPersen)}%)
                </span>
              </div>
            </div>
            <HipertensiReportSheet
              format={selectedHtFormat}
              records={activeHtPeriod.records}
              tahun={activeHtPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'hiv' && activeHivPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {HIV_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedHivFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedHivFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportFormatToCsv(
                        selectedHivFormat,
                        activeHivPeriod.records,
                        activeHivPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator: <strong className="text-slate-800">Pelayanan HIV (IKK 1.b.14)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeHivPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {hivStats.jumlahKecamatan} Kecamatan / {hivStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Total Terlayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(hivStats.totalTerlayani)}
                  </strong>{' '}
                  ({formatPersen(hivStats.proporsiTotal)})
                </span>
              </div>
            </div>

            <ReportSheet
              format={selectedHivFormat}
              records={activeHivPeriod.records}
              tahun={activeHivPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'dm' && activeDmPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {DM_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedDmFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedDmFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportDmFormatToCsv(
                        selectedDmFormat,
                        activeDmPeriod.records,
                        activeDmPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan Diabetes Melitus (IKK 1.b.11)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeDmPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {dmStats.jumlahKecamatan} Kecamatan / {dmStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Penduduk ≥15 Thn:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(dmStats.totalPenduduk15)}
                  </strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Penderita DM Terlayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(dmStats.totalFasyankes)}
                  </strong>{' '}
                  ({formatPersen(dmStats.cakupanPersen)})
                </span>
              </div>
            </div>

            <DmReportSheet
              format={selectedDmFormat}
              records={activeDmPeriod.records}
              tahun={activeDmPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'tbc' && activeTbcPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-1.5">
                  {TBC_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedTbcFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedTbcFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportTbcFormatToCsv(
                        selectedTbcFormat,
                        activeTbcPeriod.records,
                        activeTbcPeriod.patients,
                        activeTbcPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan Tuberkulosis (IKK 1.b.13)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeTbcPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {tbcStats.jumlahKecamatan} Kecamatan/Wilayah / {tbcStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Total Terduga TBC:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(tbcStats.totalFasyankes)}
                  </strong>{' '}
                  (Klinis {formatAngkaDashboard(tbcStats.totalKlinis)} · Penunjang{' '}
                  {formatAngkaDashboard(tbcStats.totalPenunjang)})
                </span>
              </div>
            </div>

            <TbcReportSheet
              format={selectedTbcFormat}
              records={activeTbcPeriod.records}
              patients={activeTbcPeriod.patients}
              tahun={activeTbcPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'odgj' && activeOdgjPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:gap-1.5">
                  {ODGJ_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedOdgjFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedOdgjFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportOdgjFormatToCsv(
                        selectedOdgjFormat,
                        activeOdgjPeriod.records,
                        activeOdgjPeriod.patients,
                        activeOdgjPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">Pelayanan ODGJ Berat (IKK 1.b.12)</strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeOdgjPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {odgjStats.jumlahKecamatan} Kecamatan / {odgjStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Terlayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(odgjStats.totalFasyankes)}
                  </strong>{' '}
                  / Proyeksi{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(odgjStats.totalProyeksi)}
                  </strong>{' '}
                  ({formatPersen(odgjStats.capaianPersen)})
                </span>
              </div>
            </div>

            <OdgjReportSheet
              format={selectedOdgjFormat}
              records={activeOdgjPeriod.records}
              patients={activeOdgjPeriod.patients}
              tahun={activeOdgjPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'bbl' && activeBblPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="rounded border border-sky-600 bg-sky-50 px-3 py-1.5 text-left text-sky-900">
                  <div className="text-xs font-semibold">
                    Format Data Pendukung Pembilang / Penyebut (IKK 1.b.5)
                  </div>
                  <div className="text-[11px] text-slate-600">
                    Persentase Pelayanan Kesehatan Bayi Baru Lahir Sesuai Standar
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportBblToCsv(
                        activeBblPeriod.records,
                        activeBblPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">
                    Pelayanan Bayi Baru Lahir (IKK 1.b.5)
                  </strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeBblPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {bblStats.jumlahKecamatan} Kecamatan / {bblStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Dilayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(bblStats.totalDilayani)}
                  </strong>{' '}
                  / Sasaran{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(bblStats.totalSasaran)}
                  </strong>{' '}
                  ({formatCapaianAngka(bblStats.capaianPersen)}%)
                </span>
              </div>
            </div>

            <BblReportSheet
              records={activeBblPeriod.records}
              tahun={activeBblPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {activeTab === 'laporan' && activeModule === 'ibubersalin' && activeIbPeriod && (
          <div className="space-y-4">
            <div className="no-print rounded-lg border border-sky-200 bg-white p-3.5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-1.5">
                  {IB_FORMAT_OPTIONS.map((opt) => {
                    const active = selectedIbFormat === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedIbFormat(opt.id)}
                        className={`rounded border px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="text-xs font-semibold">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      exportIbuBersalinFormatToCsv(
                        selectedIbFormat,
                        activeIbPeriod.records,
                        activeIbPeriod.tahun,
                        headerSettings
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" />
                    Ekspor Excel (CSV)
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-sky-100 pt-2 text-[11px] text-slate-500">
                <span>
                  Indikator:{' '}
                  <strong className="text-slate-800">
                    Pelayanan Ibu Bersalin (IKK 1.b.4)
                  </strong>
                </span>
                <span>·</span>
                <span>
                  Periode: <strong className="text-slate-800">Tahun {activeIbPeriod.tahun}</strong>
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  {ibStats.jumlahKecamatan} Kecamatan / {ibStats.jumlahFasyankes} Fasyankes
                </span>
                <span>·</span>
                <span className="font-mono-num">
                  Dilayani:{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(ibStats.totalPelayanan)}
                  </strong>{' '}
                  / Sasaran{' '}
                  <strong className="text-slate-800">
                    {formatAngkaDashboard(ibStats.totalSasaran)}
                  </strong>{' '}
                  ({formatCapaianAngka(ibStats.capaianPersen)}%)
                </span>
              </div>
            </div>

            <IbuBersalinReportSheet
              format={selectedIbFormat}
              records={activeIbPeriod.records}
              tahun={activeIbPeriod.tahun}
              header={headerSettings}
            />
          </div>
        )}

        {/* DATA MANAGER VIEWS */}
        {activeTab === 'data' &&
          (activeModule === 'kematianibu' ||
            activeModule === 'ibuhamil' ||
            activeModule === 'usia60') &&
          (() => {
            const cfg = SIMPLE_IKK_CONFIGS[activeModule];
            const period =
              activeModule === 'kematianibu'
                ? activeKiPeriod
                : activeModule === 'ibuhamil'
                  ? activeIhPeriod
                  : activeU60Period;
            const handlers =
              activeModule === 'kematianibu'
                ? kiHandlers
                : activeModule === 'ibuhamil'
                  ? ihHandlers
                  : u60Handlers;
            if (!period) return null;
            return (
              <SimpleIkkDataManagerView
                config={cfg}
                records={period.records}
                tahun={period.tahun}
                onAddOrUpdate={handlers.onAddOrUpdate}
                onDelete={handlers.onDelete}
                onImportJson={handlers.onImportJson}
                onExportJson={handlers.onExportJson}
              />
            );
          })()}

        {activeTab === 'data' && activeModule === 'stunting' && activeStuntingPeriod && (
          <StuntingDataManagerView
            records={activeStuntingPeriod.records}
            tahun={activeStuntingPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateStuntingRecord}
            onDelete={handleDeleteStuntingRecord}
            onImportJson={handleImportStuntingJson}
            onExportJson={handleExportStuntingJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'balita' && activeBalitaPeriod && (
          <BalitaDataManagerView
            records={activeBalitaPeriod.records}
            tahun={activeBalitaPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateBalitaRecord}
            onDelete={handleDeleteBalitaRecord}
            onImportJson={handleImportBalitaJson}
            onExportJson={handleExportBalitaJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'pendidikandasar' && activePddPeriod && (
          <PendidikanDasarDataManagerView
            records={activePddPeriod.records}
            tahun={activePddPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdatePddRecord}
            onDelete={handleDeletePddRecord}
            onImportJson={handleImportPddJson}
            onExportJson={handleExportPddJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'usia1559' && activeU1559Period && (
          <Usia1559DataManagerView
            records={activeU1559Period.records}
            tahun={activeU1559Period.tahun}
            onAddOrUpdate={handleAddOrUpdateU1559Record}
            onDelete={handleDeleteU1559Record}
            onImportJson={handleImportU1559Json}
            onExportJson={handleExportU1559Json}
          />
        )}

        {activeTab === 'data' && activeModule === 'hipertensi' && activeHtPeriod && (
          <HipertensiDataManagerView
            records={activeHtPeriod.records}
            tahun={activeHtPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateHtRecord}
            onDelete={handleDeleteHtRecord}
            onImportJson={handleImportHtJson}
            onExportJson={handleExportHtJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'hiv' && activeHivPeriod && (
          <DataManagerView
            records={activeHivPeriod.records}
            tahun={activeHivPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateHivRecord}
            onDelete={handleDeleteHivRecord}
            onImportJson={handleImportHivJson}
            onExportJson={handleExportHivJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'dm' && activeDmPeriod && (
          <DmDataManagerView
            records={activeDmPeriod.records}
            tahun={activeDmPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateDmRecord}
            onDelete={handleDeleteDmRecord}
            onImportJson={handleImportDmJson}
            onExportJson={handleExportDmJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'tbc' && activeTbcPeriod && (
          <TbcDataManagerView
            records={activeTbcPeriod.records}
            patients={activeTbcPeriod.patients}
            tahun={activeTbcPeriod.tahun}
            onAddOrUpdateFacility={handleAddOrUpdateTbcFacility}
            onDeleteFacility={handleDeleteTbcFacility}
            onAddOrUpdatePatient={handleAddOrUpdateTbcPatient}
            onDeletePatient={handleDeleteTbcPatient}
            onImportJson={handleImportTbcJson}
            onExportJson={handleExportTbcJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'odgj' && activeOdgjPeriod && (
          <OdgjDataManagerView
            records={activeOdgjPeriod.records}
            patients={activeOdgjPeriod.patients}
            tahun={activeOdgjPeriod.tahun}
            onAddOrUpdateFacility={handleAddOrUpdateOdgjFacility}
            onDeleteFacility={handleDeleteOdgjFacility}
            onAddOrUpdatePatient={handleAddOrUpdateOdgjPatient}
            onDeletePatient={handleDeleteOdgjPatient}
            onImportJson={handleImportOdgjJson}
            onExportJson={handleExportOdgjJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'bbl' && activeBblPeriod && (
          <BblDataManagerView
            records={activeBblPeriod.records}
            tahun={activeBblPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateBblRecord}
            onDelete={handleDeleteBblRecord}
            onImportJson={handleImportBblJson}
            onExportJson={handleExportBblJson}
          />
        )}

        {activeTab === 'data' && activeModule === 'ibubersalin' && activeIbPeriod && (
          <IbuBersalinDataManagerView
            records={activeIbPeriod.records}
            tahun={activeIbPeriod.tahun}
            onAddOrUpdate={handleAddOrUpdateIbRecord}
            onDelete={handleDeleteIbRecord}
            onImportJson={handleImportIbJson}
            onExportJson={handleExportIbJson}
          />
        )}

        {/* SUMMARY VIEWS */}
        {activeTab === 'ringkasan' &&
          (activeModule === 'kematianibu' ||
            activeModule === 'ibuhamil' ||
            activeModule === 'usia60') &&
          (() => {
            const cfg = SIMPLE_IKK_CONFIGS[activeModule];
            const period =
              activeModule === 'kematianibu'
                ? activeKiPeriod
                : activeModule === 'ibuhamil'
                  ? activeIhPeriod
                  : activeU60Period;
            if (!period) return null;
            return (
              <SimpleIkkSummaryView
                config={cfg}
                records={period.records}
                tahun={period.tahun}
                kabupaten={headerSettings.kabupatenHeader}
              />
            );
          })()}

        {activeTab === 'ringkasan' && activeModule === 'stunting' && activeStuntingPeriod && (
          <StuntingSummaryView
            records={activeStuntingPeriod.records}
            tahun={activeStuntingPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'balita' && activeBalitaPeriod && (
          <BalitaSummaryView
            records={activeBalitaPeriod.records}
            tahun={activeBalitaPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'pendidikandasar' && activePddPeriod && (
          <PendidikanDasarSummaryView
            records={activePddPeriod.records}
            tahun={activePddPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'usia1559' && activeU1559Period && (
          <Usia1559SummaryView
            records={activeU1559Period.records}
            tahun={activeU1559Period.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'hipertensi' && activeHtPeriod && (
          <HipertensiSummaryView
            records={activeHtPeriod.records}
            tahun={activeHtPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'hiv' && activeHivPeriod && (
          <SummaryView
            records={activeHivPeriod.records}
            tahun={activeHivPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'dm' && activeDmPeriod && (
          <DmSummaryView
            records={activeDmPeriod.records}
            tahun={activeDmPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'tbc' && activeTbcPeriod && (
          <TbcSummaryView
            records={activeTbcPeriod.records}
            patients={activeTbcPeriod.patients}
            tahun={activeTbcPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'odgj' && activeOdgjPeriod && (
          <OdgjSummaryView
            records={activeOdgjPeriod.records}
            patients={activeOdgjPeriod.patients}
            tahun={activeOdgjPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'bbl' && activeBblPeriod && (
          <BblSummaryView
            records={activeBblPeriod.records}
            tahun={activeBblPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'ringkasan' && activeModule === 'ibubersalin' && activeIbPeriod && (
          <IbuBersalinSummaryView
            records={activeIbPeriod.records}
            tahun={activeIbPeriod.tahun}
            kabupaten={headerSettings.kabupatenHeader}
          />
        )}

        {activeTab === 'pengaturan' && (
          <SettingsView
            header={headerSettings}
            onChange={setHeaderSettings}
            onResetDefault={handleResetDefault}
          />
        )}

        {activeTab === 'manajemen_user' && isAdmin && (
          <UserManagementView
            currentUser={userProfile}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* NEW REPORTING YEAR MODAL */}
      {newYearModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-sky-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-sky-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Buat Periode Laporan Baru ({MODULE_LABELS[activeModule]})
              </h3>
              <button
                type="button"
                onClick={() => setNewYearModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-sky-100/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePeriod} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tahun Pelaporan
                </label>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={newYearInput}
                  onChange={(e) => setNewYearInput(Number(e.target.value))}
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-mono-num focus:border-sky-500 focus:outline-none"
                />
              </div>
              <label className="flex items-start gap-2.5 rounded border border-sky-200 bg-sky-50 p-3 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cloneStructure}
                  onChange={(e) => setCloneStructure(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-sky-600"
                />
                <span>
                  Salin daftar Kecamatan &amp; Fasyankes dari tahun aktif dengan angka awal 0 (memudahkan pengisian laporan tahun baru).
                </span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewYearModalOpen(false)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  Buat Periode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* CHANGE OWN PASSWORD MODAL */}
      {passwordModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-lg border border-sky-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-sky-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Ubah Password (@{userProfile.username})
              </h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-sky-100/60 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwError('');
                if (nextPw.length < 6) {
                  setPwError('Password baru minimal 6 karakter.');
                  return;
                }
                if (nextPw !== confirmNextPw) {
                  setPwError('Konfirmasi password baru tidak cocok.');
                  return;
                }
                setSavingPw(true);
                try {
                  await changeOwnPassword(currentPw, nextPw);
                  setPasswordModalOpen(false);
                  showToast('Password akun Anda berhasil diperbarui.');
                } catch (err) {
                  setPwError(
                    err instanceof Error ? err.message : 'Gagal memperbarui password.'
                  );
                } finally {
                  setSavingPw(false);
                }
              }}
              className="space-y-3.5 p-5"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Password Saat Ini
                </label>
                <div className="relative">
                  <input
                    type={showOwnPw ? 'text' : 'password'}
                    required
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-1.5 pr-9 text-xs focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOwnPw((v) => !v)}
                    aria-label={showOwnPw ? 'Sembunyikan password' : 'Lihat password'}
                    className="absolute right-2.5 top-1.5 text-slate-400 hover:text-sky-700"
                  >
                    {showOwnPw ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Password Baru (min. 6 karakter)
                </label>
                <input
                  type={showOwnPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  maxLength={128}
                  value={nextPw}
                  onChange={(e) => setNextPw(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Konfirmasi Password Baru
                </label>
                <input
                  type={showOwnPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  maxLength={128}
                  value={confirmNextPw}
                  onChange={(e) => setConfirmNextPw(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs focus:border-sky-500 focus:outline-none"
                />
              </div>
              {pwError && (
                <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {pwError}
                </div>
              )}
              <div className="flex justify-end gap-2 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingPw}
                  className="rounded bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                >
                  {savingPw ? 'Menyimpan...' : 'Simpan Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<AppUserProfile | null>(null);

  useEffect(() => {
    let active = true;
    const verifyInitialSession = async () => {
      if (!hasSessionToken()) {
        if (active) {
          setUserProfile(null);
          setAuthReady(true);
        }
        return;
      }
      const profile = await fetchCurrentUser();
      if (active) {
        setUserProfile(profile);
        setAuthReady(true);
      }
    };
    void verifyInitialSession();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logoutFromApp();
    setUserProfile(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-sky-100/60 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-lg border border-sky-200 bg-white p-6 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600" />
          <p className="mt-3 text-xs font-medium text-slate-600">
            Memeriksa sesi login aplikasi...
          </p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <LoginView onLoginSuccess={(profile) => setUserProfile(profile)} />;
  }

  return (
    <AuthenticatedWorkspace
      userProfile={userProfile}
      onLogout={handleLogout}
    />
  );
}
