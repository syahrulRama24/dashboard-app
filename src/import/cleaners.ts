// Fungsi pembersih nilai sel dari sheet "DB Pivot".
import type { JenisKendaraan } from '../model/types';

type Cell = string | number | boolean | Date | null | undefined;

const spasi = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Teks sel (dipangkas); kosong → null. */
export function teks(v: Cell): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = spasi(String(v));
  return s === '' || s === '-' ? null : s;
}

/** Nomor dokumen (PR/PO/GR/kontrak). Angka 1000293885 → "1000293885". */
export function nomorDokumen(v: Cell): string | null {
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(v);
  return teks(v);
}

/**
 * "Rp 10,000,000" / "Rp10.000.000" / 10000000 → 10000000.
 * Kosong → null. Teks yang tidak bisa dibaca → NaN (dicatat sebagai masalah kualitas).
 */
export function parseRupiah(v: Cell): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : Number.NaN;
  if (typeof v !== 'string') return Number.NaN;
  let s = v.replace(/rp\.?/i, '').replace(/\s+/g, '');
  if (s === '' || s === '-') return null;
  const negatif = /^\(.*\)$/.test(s) || s.startsWith('-');
  s = s.replace(/[()-]/g, '');
  // Pemisah ribuan bisa "," (10,000,000) atau "." (10.000.000). Desimal (",50"/".50") dibuang.
  const m = s.match(/^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2}))?$/);
  if (!m) return Number.NaN;
  const n = Number(m[1].replace(/[.,]/g, ''));
  return negatif ? -n : n;
}

/** Angka biasa (volume, tahun, persen). */
export function angka(v: Cell): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const s = v.replace(/%/g, '').replace(',', '.').trim();
    if (s === '' || s === '-') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : Number.NaN;
  }
  return Number.NaN;
}

/** "11 Bulan" → 11. */
export function parseSisaBulan(v: Cell): number | null {
  if (typeof v === 'number') return v;
  const s = teks(v);
  if (!s) return null;
  const m = s.match(/-?\d+/);
  return m ? Number(m[0]) : null;
}

/** Tanggal sel Excel → Date (tanpa jam). */
export function tanggal(v: Cell): Date | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  return null;
}

/**
 * Sisa bulan dengan rumus yang sama seperti kolom "SISA BULAN" di Excel:
 * INT((AKHIR PELAKSANAAN KONTRAK - TODAY()) / 30).
 * Kontrak yang sudah berakhir menghasilkan angka negatif, sama seperti Excel.
 */
export function sisaBulanRumusExcel(hariIni: Date, akhir: Date): number {
  const hari0 = Date.UTC(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate());
  const akhir0 = Date.UTC(akhir.getUTCFullYear(), akhir.getUTCMonth(), akhir.getUTCDate());
  return Math.floor((akhir0 - hari0) / 86_400_000 / 30);
}

/** "MCS (Mobile Customer Service)" → "MCS". */
export function jenisKendaraan(v: Cell): JenisKendaraan | null {
  const s = teks(v)?.toUpperCase() ?? '';
  if (s.startsWith('MCS')) return 'MCS';
  if (s.startsWith('PJR')) return 'PJR';
  return null;
}

/** Kunci pembanding nama penyedia: abaikan huruf besar/kecil, spasi, dan titik. */
export function kunciPenyedia(nama: string): string {
  return spasi(nama).toUpperCase().replace(/\./g, '').replace(/^PT\s*/, 'PT ');
}
