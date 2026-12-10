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
  barisExcel: number;
  ruas: string;
  jenis: JenisKendaraan;
  volume: number;
  jenisKontrak: string; // SPK / SIPP
  nomorKontrak: string;
  awalKontrak: Date | null;
  akhirKontrak: Date | null;
  /** Dihitung ulang saat impor dengan rumus Excel: INT((akhir - hari ini)/30). */
  sisaBulan: number | null;
  /** Nilai "SISA BULAN" seperti tertulis di Excel. */
  sisaBulanExcel: number | null;
  penyedia: string; // sudah dinormalisasi
  penyediaAsli: string; // ejaan asli di Excel
  tipeKendaraan: string;
  tahunKendaraan: number | null;
  hargaSatuan: number | null;
  /** Teks bebas sesuai isi kolom NO POL. */
  noPol: string | null;
  noLambung: string | null;
  hps: number | null;
  persenHps: number | null;
  progres: ProgresBulanan[];
  bebanPerRuas: number | null;
  keterangan: string | null;
  status: string | null;
}

/** Catatan masalah yang ditemukan saat impor, ditampilkan ke pengguna. */
export interface LaporanKualitas {
  barisDibaca: number;
  barisDilewati: { baris: number; alasan: string }[];
  penyediaDigabung: { asli: string; menjadi: string; jumlah: number }[];
  noPolDuplikat: string[];
  nilaiGagalDibaca: { baris: number; kolom: string; nilai: string }[];
  /** Nomor baris Excel unit yang kolom PENYEDIA JASA-nya kosong. */
  unitTanpaPenyedia: number[];
  sisaBulanBerbeda: { baris: number; excel: number; dihitung: number }[];
  /** Tagihan yang jauh di atas harga satuan (kemungkinan nomor dokumen); tidak ikut dijumlahkan. */
  tagihanJanggal: { baris: number; bulan: Bulan; nilai: number }[];
}

/** Naikkan bila bentuk DataDashboard berubah, agar data lama di browser diminta impor ulang. */
export const VERSI_SKEMA = 2;

export interface DataDashboard {
  versiSkema: number;
  namaFile: string;
  diimporPada: Date;
  units: Unit[];
  kualitas: LaporanKualitas;
}
