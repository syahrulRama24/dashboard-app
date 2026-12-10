// Model data hasil impor sheet "DB Pivot". Diisi oleh importer di Tahap 2.

export type JenisKendaraan = 'MCS' | 'PJR';

export const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;
export type Bulan = (typeof BULAN)[number];

/** Progres pengadaan satu unit pada satu bulan. PR/PO/GR = nomor dokumen (terisi atau belum). */
export interface ProgresBulanan {
  bulan: Bulan;
  nomorKontrak: string | null;
  nilaiKontrak: number | null;
  pr: string | null;
  po: string | null;
  gr: string | null;
  tagihan: number | null;
}

/** Satu baris DB Pivot = satu unit kendaraan. */
export interface Unit {
  id: string;
  ruas: string;
  jenis: JenisKendaraan;
  volume: number;
  jenisKontrak: string; // SPK / SIPP
  nomorKontrak: string;
  awalKontrak: Date | null;
  akhirKontrak: Date | null;
  sisaBulan: number | null;
  penyedia: string; // sudah dinormalisasi
  penyediaAsli: string; // ejaan asli di Excel
  tipeKendaraan: string;
  tahunKendaraan: number | null;
  hargaSatuan: number | null;
  noPol: string | null;
  noLambung: string | null;
  hps: number | null;
  persenHps: number | null;
  progres: ProgresBulanan[];
  keterangan: string | null;
  status: string | null;
}

/** Catatan masalah yang ditemukan saat impor, ditampilkan ke pengguna. */
export interface LaporanKualitas {
  barisDibaca: number;
  barisDilewati: { baris: number; alasan: string }[];
  penyediaDigabung: { asli: string; menjadi: string }[];
  noPolDuplikat: string[];
  nilaiGagalDibaca: { baris: number; kolom: string; nilai: string }[];
}

export interface DataDashboard {
  namaFile: string;
  diimporPada: Date;
  units: Unit[];
  kualitas: LaporanKualitas;
}
