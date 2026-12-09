import { TbcFacilityRecord, TbcPatientRecord, TbcPeriod } from '../types/tbc';

interface SeedTbcRow {
  kecamatanNo: number;
  kecamatan: string;
  subGroup?: string;
  fasyankes: string;
  pemeriksaanKlinis: number;
  pemeriksaanPenunjang: number;
  edukasi: number;
}

const RAW_TBC_SERANG_2025: SeedTbcRow[] = [
  { kecamatanNo: 1, kecamatan: 'Cinangka', fasyankes: 'Puskesmas Cinangka', pemeriksaanKlinis: 811, pemeriksaanPenunjang: 555, edukasi: 0 },
  { kecamatanNo: 1, kecamatan: 'Cinangka', fasyankes: 'Klinik Bertha Medika', pemeriksaanKlinis: 5, pemeriksaanPenunjang: 1, edukasi: 0 },

  { kecamatanNo: 2, kecamatan: 'Padarincang', fasyankes: 'Puskesmas Padarincang', pemeriksaanKlinis: 53, pemeriksaanPenunjang: 1158, edukasi: 0 },
  { kecamatanNo: 2, kecamatan: 'Padarincang', fasyankes: 'Klinik Mega', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 3, kecamatan: 'Ciomas', fasyankes: 'Ciomas', pemeriksaanKlinis: 423, pemeriksaanPenunjang: 883, edukasi: 0 },
  { kecamatanNo: 3, kecamatan: 'Ciomas', fasyankes: 'Klinik Mitra Sanusi', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 4, kecamatan: 'Pabuaran', fasyankes: 'Puskesmas Pabuaran', pemeriksaanKlinis: 83, pemeriksaanPenunjang: 1271, edukasi: 0 },
  { kecamatanNo: 4, kecamatan: 'Pabuaran', fasyankes: 'Klinik Dokter Wimin Tehja', pemeriksaanKlinis: 5, pemeriksaanPenunjang: 37, edukasi: 0 },
  { kecamatanNo: 4, kecamatan: 'Pabuaran', fasyankes: 'Klinik Ikhlas Medika 5', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 4, kecamatan: 'Pabuaran', fasyankes: 'Klinik Husada Mandiri', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 5, kecamatan: 'Gunungsari', fasyankes: 'Puskesmas Gunungsari', pemeriksaanKlinis: 129, pemeriksaanPenunjang: 271, edukasi: 0 },
  { kecamatanNo: 5, kecamatan: 'Gunungsari', fasyankes: 'Klinik Delima Medica', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 1, edukasi: 0 },

  { kecamatanNo: 6, kecamatan: 'Baros', fasyankes: 'Puskesmas Baros', pemeriksaanKlinis: 1014, pemeriksaanPenunjang: 322, edukasi: 0 },
  { kecamatanNo: 6, kecamatan: 'Baros', fasyankes: 'Klinik Otika Banten', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 6, kecamatan: 'Baros', fasyankes: 'RS. Ottika Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 327, edukasi: 0 },

  { kecamatanNo: 7, kecamatan: 'Petir', fasyankes: 'Puskesmas Petir', pemeriksaanKlinis: 913, pemeriksaanPenunjang: 446, edukasi: 0 },
  { kecamatanNo: 7, kecamatan: 'Petir', fasyankes: 'Klinik Arrahmah Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 79, edukasi: 0 },
  { kecamatanNo: 7, kecamatan: 'Petir', fasyankes: 'RS. Ar-Rahmah Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 499, edukasi: 0 },

  { kecamatanNo: 8, kecamatan: 'Tunjungteja', fasyankes: 'Puskesmas Tunjungteja', pemeriksaanKlinis: 696, pemeriksaanPenunjang: 349, edukasi: 0 },
  { kecamatanNo: 8, kecamatan: 'Tunjungteja', fasyankes: 'Klinik Uswah Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 9, kecamatan: 'Cikeusal', fasyankes: 'Puskesmas Cikeusal', pemeriksaanKlinis: 1094, pemeriksaanPenunjang: 838, edukasi: 0 },
  { kecamatanNo: 9, kecamatan: 'Cikeusal', fasyankes: 'Klinik AMC', pemeriksaanKlinis: 12, pemeriksaanPenunjang: 33, edukasi: 0 },
  { kecamatanNo: 9, kecamatan: 'Cikeusal', fasyankes: 'Klinik Aulia Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 10, kecamatan: 'Pamarayan', fasyankes: 'Puskesmas Pamarayan', pemeriksaanKlinis: 361, pemeriksaanPenunjang: 1008, edukasi: 0 },

  { kecamatanNo: 11, kecamatan: 'Bandung', fasyankes: 'Puskesmas Bandung', pemeriksaanKlinis: 410, pemeriksaanPenunjang: 535, edukasi: 0 },
  { kecamatanNo: 11, kecamatan: 'Bandung', fasyankes: 'Klinik Verena Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 19, edukasi: 0 },
  { kecamatanNo: 11, kecamatan: 'Bandung', fasyankes: 'DPM dr.Marihot Parulian Simanjuntak', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 4, edukasi: 0 },

  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Puskesmas Jawilan', pemeriksaanKlinis: 97, pemeriksaanPenunjang: 1708, edukasi: 0 },
  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Klinik Modern Medika Kareo', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 239, edukasi: 0 },
  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Klinik Citra Sehat Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Klinik Kartini Jawilan', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 12, kecamatan: 'Jawilan', fasyankes: 'Klinik Kareo Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 13, kecamatan: 'Kopo', fasyankes: 'Puskesmas Kopo', pemeriksaanKlinis: 290, pemeriksaanPenunjang: 407, edukasi: 0 },
  { kecamatanNo: 13, kecamatan: 'Kopo', fasyankes: 'Klinik Pisang Mas Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 2, edukasi: 0 },
  { kecamatanNo: 13, kecamatan: 'Nyompok', fasyankes: 'Puskesmas Nyompok', pemeriksaanKlinis: 245, pemeriksaanPenunjang: 456, edukasi: 0 },
  { kecamatanNo: 13, kecamatan: 'Nyompok', fasyankes: 'Klinik Eco Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 13, kecamatan: 'Nyompok', fasyankes: 'Klinik Insani', pemeriksaanKlinis: 4, pemeriksaanPenunjang: 2, edukasi: 0 },
  { kecamatanNo: 13, kecamatan: 'Nyompok', fasyankes: 'Klinik Enggal Sehat', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 12, edukasi: 0 },

  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Puskesmas Cikande', pemeriksaanKlinis: 600, pemeriksaanPenunjang: 1136, edukasi: 0 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Klinik Ambon Era Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 12, edukasi: 0 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Klinik Gandi Medika', pemeriksaanKlinis: 7, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Klinik Nurhikmat Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 18, edukasi: 0 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Klinik Pratama Modern Medika Cikande', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 14, kecamatan: 'Cikande', fasyankes: 'Klinik Mitra Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 2, edukasi: 0 },

  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Puskesmas Kibin', pemeriksaanKlinis: 323, pemeriksaanPenunjang: 1050, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Tambak Medika', pemeriksaanKlinis: 12, pemeriksaanPenunjang: 28, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Pratama Gama Tama', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 473, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Pratama Gama Tama 2', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 88, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Sapta Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 112, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Muchibbat', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 6, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Kibin Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 27, edukasi: 0 },
  { kecamatanNo: 15, kecamatan: 'Kibin', fasyankes: 'Klinik Selaras Medical Kibin', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Kragilan', fasyankes: 'Puskesmas Kragilan', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 1389, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Kragilan', fasyankes: 'Klinik Pratama Modern Medika Kragilan', pemeriksaanKlinis: 11, pemeriksaanPenunjang: 56, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Kragilan', fasyankes: 'RS Adhyaksa', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Pematang', fasyankes: 'Puskesmas Pematang', pemeriksaanKlinis: 169, pemeriksaanPenunjang: 1048, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Pematang', fasyankes: 'Aya Klinik', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Pematang', fasyankes: 'Klinik Elni', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 16, kecamatan: 'Kragilan', subGroup: 'Wilayah PKM Pematang', fasyankes: 'Klinik Binong Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 17, kecamatan: 'Waringinkurung', fasyankes: 'Puskesmas Waringinkurung', pemeriksaanKlinis: 226, pemeriksaanPenunjang: 931, edukasi: 0 },
  { kecamatanNo: 17, kecamatan: 'Waringinkurung', fasyankes: 'Klinik Kusuma Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 17, kecamatan: 'Waringinkurung', fasyankes: 'DPM dr. Slamet', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 18, kecamatan: 'Mancak', fasyankes: 'Puskesmas Mancak', pemeriksaanKlinis: 336, pemeriksaanPenunjang: 536, edukasi: 0 },

  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Puskesmas Anyar', pemeriksaanKlinis: 95, pemeriksaanPenunjang: 1901, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Afina', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 63, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Wisata Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 3, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Annisa Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Rahma Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 2, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Putra Banten I', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 19, kecamatan: 'Anyar', fasyankes: 'Klinik Retno Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 20, kecamatan: 'Bojonegara', fasyankes: 'Puskesmas Bojonegara', pemeriksaanKlinis: 78, pemeriksaanPenunjang: 1072, edukasi: 0 },
  { kecamatanNo: 20, kecamatan: 'Bojonegara', fasyankes: 'Klinik Harta Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 20, kecamatan: 'Bojonegara', fasyankes: 'Klinik Rahima Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 28, edukasi: 0 },
  { kecamatanNo: 20, kecamatan: 'Bojonegara', fasyankes: 'RS Tonggak Husada', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 90, edukasi: 0 },

  { kecamatanNo: 21, kecamatan: 'Puloampel', fasyankes: 'Puskesmas Puloampel', pemeriksaanKlinis: 277, pemeriksaanPenunjang: 624, edukasi: 0 },
  { kecamatanNo: 21, kecamatan: 'Puloampel', fasyankes: 'Klinik Keluarga', pemeriksaanKlinis: 3, pemeriksaanPenunjang: 9, edukasi: 0 },
  { kecamatanNo: 21, kecamatan: 'Puloampel', fasyankes: 'Klinik Salira', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Puskesmas Kramatwatu', pemeriksaanKlinis: 512, pemeriksaanPenunjang: 1756, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Murasaki Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 21, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Griya Sehat', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Amal Insani', pemeriksaanKlinis: 39, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Kiara Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Pin Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Klinik Fatahilah Medika', pemeriksaanKlinis: 58, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'RS Ibu dan Anak Permata Serdang', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 61, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'RS Kurnia Serang', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 519, edukasi: 0 },
  { kecamatanNo: 22, kecamatan: 'Kramatwatu', fasyankes: 'Bethsaida Hospital Serang', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 113, edukasi: 0 },

  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Puskesmas Ciruas', pemeriksaanKlinis: 929, pemeriksaanPenunjang: 861, edukasi: 0 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Klinik Rizki Sehat', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Klinik Andri Medistra', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 20, edukasi: 0 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Klinik Multazam', pemeriksaanKlinis: 28, pemeriksaanPenunjang: 31, edukasi: 0 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'Klinik Khoirunnisa', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 23, kecamatan: 'Ciruas', fasyankes: 'RS Hermina Ciruas', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 799, edukasi: 0 },

  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'Puskesmas Pontang', pemeriksaanKlinis: 683, pemeriksaanPenunjang: 832, edukasi: 0 },
  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'Klinik Burak Medika', pemeriksaanKlinis: 1, pemeriksaanPenunjang: 2, edukasi: 0 },
  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'Klinik Erlangga', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },
  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'Klinik Assyifa Tazkia Medika', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 1, edukasi: 0 },
  { kecamatanNo: 24, kecamatan: 'Pontang', fasyankes: 'DPM dr. Edi', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 7, edukasi: 0 },

  { kecamatanNo: 25, kecamatan: 'Carenang', fasyankes: 'Puskesmas Carenang', pemeriksaanKlinis: 140, pemeriksaanPenunjang: 687, edukasi: 0 },
  { kecamatanNo: 25, kecamatan: 'Carenang', fasyankes: 'Klinik Arrahim', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 26, kecamatan: 'Binuang', fasyankes: 'Puskesmas Binuang', pemeriksaanKlinis: 135, pemeriksaanPenunjang: 451, edukasi: 0 },

  { kecamatanNo: 27, kecamatan: 'Tirtayasa', fasyankes: 'Puskesmas Tirtayasa', pemeriksaanKlinis: 385, pemeriksaanPenunjang: 653, edukasi: 0 },
  { kecamatanNo: 27, kecamatan: 'Tirtayasa', fasyankes: 'Klinik Jongjing Medistra', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 32, edukasi: 0 },
  { kecamatanNo: 27, kecamatan: 'Tirtayasa', fasyankes: 'Klinik Dokter Uly', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 0, edukasi: 0 },

  { kecamatanNo: 28, kecamatan: 'Tanara', fasyankes: 'Puskesmas Tanara', pemeriksaanKlinis: 567, pemeriksaanPenunjang: 420, edukasi: 0 },
  { kecamatanNo: 28, kecamatan: 'Tanara', fasyankes: 'Klinik Talang Mas Medika', pemeriksaanKlinis: 3, pemeriksaanPenunjang: 43, edukasi: 0 },
  { kecamatanNo: 28, kecamatan: 'Tanara', fasyankes: 'Klinik Salama Medika', pemeriksaanKlinis: 2, pemeriksaanPenunjang: 8, edukasi: 0 },

  { kecamatanNo: 29, kecamatan: 'Lebakwangi', fasyankes: 'Puskesmas Lebakwangi', pemeriksaanKlinis: 1320, pemeriksaanPenunjang: 705, edukasi: 0 },

  { kecamatanNo: 30, kecamatan: 'Serang', fasyankes: 'RS. Dradjat Prawiranegara', pemeriksaanKlinis: 0, pemeriksaanPenunjang: 2208, edukasi: 0 },
];

export const SEED_TBC_RECORDS_2025: TbcFacilityRecord[] = RAW_TBC_SERANG_2025.map((row, idx) => {
  const jumlahFasyankes = row.pemeriksaanKlinis + row.pemeriksaanPenunjang + row.edukasi;
  return {
    id: `tbc-2025-${idx + 1}`,
    kecamatanNo: row.kecamatanNo,
    kecamatan: row.kecamatan,
    subGroup: row.subGroup,
    fasyankes: row.fasyankes,
    pemeriksaanKlinis: row.pemeriksaanKlinis,
    pemeriksaanPenunjang: row.pemeriksaanPenunjang,
    edukasi: row.edukasi,
    jumlahFasyankes,
    perkiraanTerduga: jumlahFasyankes,
    ket: '',
  };
});

const RAW_TBC_PATIENTS_2025: {
  nomor: number;
  nama: string;
  fasyankes: string;
  kecamatan: string;
}[] = [
  { nomor: 1, nama: 'Rohanah', fasyankes: 'Klinik Pratama Gama Tama', kecamatan: 'Kibin' },
  { nomor: 2, nama: 'Iwan', fasyankes: 'Puskesmas Anyar', kecamatan: 'Anyar' },
  { nomor: 3, nama: 'Juremi', fasyankes: 'Puskesmas Baros Kab. Serang', kecamatan: 'Baros' },
  { nomor: 4, nama: 'Alwan', fasyankes: 'Puskesmas Bojonegara', kecamatan: 'Bojonegara' },
  { nomor: 5, nama: 'Hairul Yadi', fasyankes: 'Puskesmas Bojonegara', kecamatan: 'Bojonegara' },
  { nomor: 6, nama: 'Sabilillah', fasyankes: 'Puskesmas Carenang', kecamatan: 'Carenang' },
  { nomor: 7, nama: 'Supitriyani', fasyankes: 'Puskesmas Cikande', kecamatan: 'Cikande' },
  { nomor: 8, nama: 'Endang Rustandi', fasyankes: 'Puskesmas Cikeusal', kecamatan: 'Cikeusal' },
  { nomor: 9, nama: 'Lili Pudholi', fasyankes: 'Puskesmas Cikeusal', kecamatan: 'Cikeusal' },
  { nomor: 10, nama: 'Nahrudin', fasyankes: 'Puskesmas Cikeusal', kecamatan: 'Cikeusal' },
  { nomor: 11, nama: 'Muhammad Ali Murtadho', fasyankes: 'Puskesmas Ciruas', kecamatan: 'Ciruas' },
  { nomor: 12, nama: 'Rizky Rominto', fasyankes: 'Puskesmas Ciruas', kecamatan: 'Ciruas' },
  { nomor: 13, nama: 'Wanodya. Dp', fasyankes: 'Puskesmas Ciruas', kecamatan: 'Ciruas' },
  { nomor: 14, nama: 'Suntini', fasyankes: 'Puskesmas Jawilan', kecamatan: 'Jawilan' },
  { nomor: 15, nama: 'Dimas Arya Santono', fasyankes: 'Puskesmas Kragilan', kecamatan: 'Kragilan' },
  { nomor: 16, nama: 'Muhamad Daman', fasyankes: 'Puskesmas Kragilan', kecamatan: 'Kragilan' },
  { nomor: 17, nama: 'Sahri', fasyankes: 'Puskesmas Pabuaran', kecamatan: 'Pabuaran' },
  { nomor: 18, nama: 'Mutliyawati', fasyankes: 'Puskesmas Padarincang', kecamatan: 'Padarincang' },
  { nomor: 19, nama: 'Akhmad Dasuki', fasyankes: 'Puskesmas Pematang', kecamatan: 'Kragilan' },
  { nomor: 20, nama: 'Hariri', fasyankes: 'Puskesmas Pematang', kecamatan: 'Kragilan' },
  { nomor: 21, nama: 'Siti Aisyah', fasyankes: 'Puskesmas Pematang', kecamatan: 'Kragilan' },
  { nomor: 22, nama: 'Rahmat', fasyankes: 'Puskesmas Petir', kecamatan: 'Petir' },
  { nomor: 23, nama: 'Alpiyah', fasyankes: 'Puskesmas Pontang', kecamatan: 'Pontang' },
  { nomor: 24, nama: 'Anggi Sabrina', fasyankes: 'Puskesmas Tanara', kecamatan: 'Tanara' },
  { nomor: 25, nama: 'Armunah', fasyankes: 'Puskesmas Tirtayasa', kecamatan: 'Tirtayasa' },
  { nomor: 26, nama: 'Radin', fasyankes: 'Puskesmas Tirtayasa', kecamatan: 'Tirtayasa' },
  { nomor: 27, nama: 'Faisal', fasyankes: 'Puskesmas Tunjung Teja', kecamatan: 'Tunjung Teja' },
  { nomor: 28, nama: 'Hariyanti', fasyankes: 'RS Ar-Rahmah Medika', kecamatan: 'Petir' },
  { nomor: 29, nama: 'Dalimah', fasyankes: 'RS Hermina Ciruas', kecamatan: 'Ciruas' },
  { nomor: 30, nama: 'Ijah Hodijah', fasyankes: 'RS Hermina Ciruas', kecamatan: 'Ciruas' },
  { nomor: 31, nama: 'Sahroni', fasyankes: 'RS Hermina Ciruas', kecamatan: 'Ciruas' },
  { nomor: 32, nama: 'Rodiyah', fasyankes: 'RS Kurnia Serang', kecamatan: 'Kramatwatu' },
  { nomor: 33, nama: 'Mad Salim', fasyankes: 'RS Otika Medika', kecamatan: 'Baros' },
  { nomor: 34, nama: 'Andi', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 35, nama: 'Awaludin', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 36, nama: 'Cahyati', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 37, nama: 'Hera Andini', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 38, nama: 'Julina', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 39, nama: 'Komariyah', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 40, nama: 'Muthmainah', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 41, nama: 'Sahroni', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 42, nama: 'Sapiah', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 43, nama: 'Sarub', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 44, nama: 'Setyo Aji Ramadhan', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45, nama: 'Suhanah', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 46, nama: 'Suirat', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 47, nama: 'Suprihati', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 48, nama: 'Abu Hasan', fasyankes: 'Bethsaida Hospital Serang', kecamatan: 'Kramatwatu' },
  { nomor: 49, nama: 'Adiva Fazia Zulfa', fasyankes: 'Bethsaida Hospital Serang', kecamatan: 'Kramatwatu' },
  { nomor: 50, nama: 'Agung Budisaptoro', fasyankes: 'Bethsaida Hospital Serang', kecamatan: 'Kramatwatu' },
  { nomor: 45988, nama: 'Wawan', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45989, nama: 'Wirat', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45990, nama: 'Yahya', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45991, nama: 'Yamah', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45992, nama: 'Yani Handayani', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45993, nama: 'Yanti Suryanti', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45994, nama: 'Yati', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45995, nama: 'Yuli Setiawati', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45996, nama: 'Yus Yunus', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45997, nama: 'Yuyun Susilarisa', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45998, nama: 'Zehan Sakhi Pratama', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
  { nomor: 45999, nama: 'Zelya Mehtiren', fasyankes: 'RS Umum Daerah dr. Drajat Prawiranegara', kecamatan: 'Serang Kota' },
];

export const SEED_TBC_PATIENTS_2025: TbcPatientRecord[] = RAW_TBC_PATIENTS_2025.map((p) => ({
  id: `tbc-pt-2025-${p.nomor}`,
  nomor: p.nomor,
  nama: p.nama,
  fasyankes: p.fasyankes,
  kecamatan: p.kecamatan,
  statusTerlayani: 'Sudah terlayani',
  jenisPelayanan: 'Klinis/Penunjang',
  ket: '',
}));

export function createInitialTbcPeriods(): TbcPeriod[] {
  return [
    {
      id: 'tbc-periode-2025',
      tahun: 2025,
      label: 'Tahun 2025',
      records: SEED_TBC_RECORDS_2025,
      patients: SEED_TBC_PATIENTS_2025,
      updatedAt: '2026-03-09T00:00:00.000Z',
    },
  ];
}
