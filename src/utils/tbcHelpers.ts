import { ReportHeaderSettings } from '../types/report';
import {
  TbcFacilityRecord,
  TbcFormatId,
  TbcKecamatanNameGroup,
  TbcNoGroup,
  TbcPatientRecord,
  TbcSubGroup,
} from '../types/tbc';

/**
 * Group TBC facility records into a 3-tier hierarchy matching the official PDF layout:
 * 1. `kecamatanNo` (No column spans all rows sharing this number, e.g., No 13 spans Kopo + Nyompok)
 * 2. `kecamatan` (Kecamatan column spans all rows sharing this Kecamatan name inside that No)
 * 3. `subGroup` (Subtotal column spans rows sharing this sub-group, e.g., No 16 Kragilan splits 1458 & 1217)
 */
export function groupTbcRecordsHierarchically(records: TbcFacilityRecord[]): TbcNoGroup[] {
  const noMap = new Map<number, TbcFacilityRecord[]>();

  for (const rec of records) {
    const arr = noMap.get(rec.kecamatanNo);
    if (arr) {
      arr.push(rec);
    } else {
      noMap.set(rec.kecamatanNo, [rec]);
    }
  }

  const sortedNos = Array.from(noMap.keys()).sort((a, b) => a - b);

  return sortedNos.map((kecamatanNo) => {
    const list = noMap.get(kecamatanNo) || [];

    // Preserve insertion order for Kecamatan names within same No (e.g., Kopo then Nyompok)
    const kecOrder: string[] = [];
    const kecMap = new Map<string, TbcFacilityRecord[]>();

    for (const r of list) {
      const kecKey = r.kecamatan.trim();
      const existing = kecMap.get(kecKey);
      if (existing) {
        existing.push(r);
      } else {
        kecOrder.push(kecKey);
        kecMap.set(kecKey, [r]);
      }
    }

    const kecamatanGroups: TbcKecamatanNameGroup[] = kecOrder.map((kecamatan) => {
      const kecRows = kecMap.get(kecamatan) || [];
      const subOrder: string[] = [];
      const subMap = new Map<string, TbcFacilityRecord[]>();

      for (const r of kecRows) {
        const subKey = (r.subGroup || '').trim() || '__default__';
        const existing = subMap.get(subKey);
        if (existing) {
          existing.push(r);
        } else {
          subOrder.push(subKey);
          subMap.set(subKey, [r]);
        }
      }

      const subGroups: TbcSubGroup[] = subOrder.map((subKey) => {
        const facilities = subMap.get(subKey) || [];
        return {
          key: `${kecamatanNo}::${kecamatan}::${subKey}`,
          subGroupLabel: subKey === '__default__' ? undefined : subKey,
          facilities,
          totalKlinis: facilities.reduce((s, f) => s + f.pemeriksaanKlinis, 0),
          totalPenunjang: facilities.reduce((s, f) => s + f.pemeriksaanPenunjang, 0),
          totalEdukasi: facilities.reduce((s, f) => s + f.edukasi, 0),
          totalFasyankes: facilities.reduce((s, f) => s + f.jumlahFasyankes, 0),
          totalPerkiraan: facilities.reduce((s, f) => s + f.perkiraanTerduga, 0),
        };
      });

      return {
        kecamatan,
        rowCount: kecRows.length,
        subGroups,
      };
    });

    return {
      kecamatanNo,
      rowCount: list.length,
      kecamatanGroups,
    };
  });
}

export function flattenTbcSubGroups(records: TbcFacilityRecord[]): (TbcSubGroup & {
  kecamatanNo: number;
  kecamatan: string;
})[] {
  const noGroups = groupTbcRecordsHierarchically(records);
  const result: (TbcSubGroup & { kecamatanNo: number; kecamatan: string })[] = [];
  for (const ng of noGroups) {
    for (const kg of ng.kecamatanGroups) {
      for (const sg of kg.subGroups) {
        result.push({
          ...sg,
          kecamatanNo: ng.kecamatanNo,
          kecamatan: kg.kecamatan,
        });
      }
    }
  }
  return result;
}

export function computeTbcSummaryStats(
  records: TbcFacilityRecord[],
  patients: TbcPatientRecord[] = []
) {
  const noGroups = groupTbcRecordsHierarchically(records);
  const subGroups = flattenTbcSubGroups(records);
  const totalKlinis = records.reduce((s, r) => s + r.pemeriksaanKlinis, 0);
  const totalPenunjang = records.reduce((s, r) => s + r.pemeriksaanPenunjang, 0);
  const totalEdukasi = records.reduce((s, r) => s + r.edukasi, 0);
  const totalFasyankes = records.reduce((s, r) => s + r.jumlahFasyankes, 0);
  const totalPerkiraan = records.reduce((s, r) => s + r.perkiraanTerduga, 0);
  const capaianPersen =
    totalPerkiraan > 0 ? Math.min(100, (totalFasyankes / totalPerkiraan) * 100) : 0;

  return {
    noGroups,
    subGroups,
    jumlahKecamatan: noGroups.reduce((s, g) => s + g.kecamatanGroups.length, 0),
    jumlahFasyankes: records.length,
    jumlahPasienRincian: patients.length,
    totalKlinis,
    totalPenunjang,
    totalEdukasi,
    totalFasyankes,
    totalPerkiraan,
    capaianPersen,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTbcFormatToCsv(
  format: TbcFormatId,
  records: TbcFacilityRecord[],
  patients: TbcPatientRecord[],
  tahun: number,
  header: ReportHeaderSettings
) {
  const stats = computeTbcSummaryStats(records, patients);
  const rows: (string | number)[][] = [];

  if (format === 'tbc_format1') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Data Pendukung Pembilang IKK 1.b.13']);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Pemeriksaan Klinis Berdasarkan Gejala dan Tanda',
      'Pemeriksaan Penunjang',
      'Edukasi',
      'Jumlah (Fasyankes)',
      'Jumlah (Kecamatan)',
      'Ket',
    ]);
    stats.noGroups.forEach((ng) => {
      let isFirstNo = true;
      ng.kecamatanGroups.forEach((kg) => {
        let isFirstKec = true;
        kg.subGroups.forEach((sg) => {
          sg.facilities.forEach((f, fIdx) => {
            rows.push([
              isFirstNo ? ng.kecamatanNo : '',
              isFirstKec ? kg.kecamatan : '',
              f.fasyankes,
              f.pemeriksaanKlinis,
              f.pemeriksaanPenunjang,
              f.edukasi,
              f.jumlahFasyankes,
              fIdx === 0 ? sg.totalFasyankes : '',
              f.ket || '',
            ]);
            isFirstNo = false;
            isFirstKec = false;
          });
        });
      });
    });
    rows.push([
      '',
      'Jumlah',
      '',
      stats.totalKlinis,
      stats.totalPenunjang,
      stats.totalEdukasi,
      stats.totalFasyankes,
      stats.totalFasyankes,
      '',
    ]);
  } else if (format === 'tbc_format2') {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Sumber Data Pendukung IKK 1.b.13']);
    rows.push([
      'No',
      'Kecamatan',
      'Fasyankes',
      'Jumlah Perkiraan Orang Yang Terduga Tuberkulosis',
      'Ket',
    ]);
    stats.noGroups.forEach((ng) => {
      let isFirstNo = true;
      ng.kecamatanGroups.forEach((kg) => {
        let isFirstKec = true;
        kg.subGroups.forEach((sg) => {
          sg.facilities.forEach((f, fIdx) => {
            rows.push([
              isFirstNo ? ng.kecamatanNo : '',
              isFirstKec ? kg.kecamatan : '',
              f.fasyankes,
              fIdx === 0 ? sg.totalPerkiraan : '',
              f.ket || '',
            ]);
            isFirstNo = false;
            isFirstKec = false;
          });
        });
      });
    });
    rows.push(['', 'Jumlah', '', stats.totalPerkiraan, '']);
  } else {
    rows.push([header.namaDinas, header.kabupatenHeader, `TAHUN ${tahun}`, 'Format Sumber Data Pendukung Pembilang IKK 1.b.13 (Rincian)']);
    rows.push([
      'No',
      'Nama',
      'Rumah Sakit / Puskesmas',
      'Kecamatan',
      'Sudah terlayani / Belum',
      'Jenis Pelayanan',
      'Ket',
    ]);
    [...patients]
      .sort((a, b) => a.nomor - b.nomor)
      .forEach((p) => {
        rows.push([
          p.nomor,
          p.nama,
          p.fasyankes,
          p.kecamatan,
          p.statusTerlayani,
          p.jenisPelayanan,
          p.ket || '',
        ]);
      });
  }

  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const tag =
    format === 'tbc_format1'
      ? 'Pembilang'
      : format === 'tbc_format2'
        ? 'Perkiraan_Terduga'
        : 'Rincian_Terduga';
  link.download = `Laporan_TBC_IKK_1b13_${tag}_${tahun}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
