import type { DataDashboard } from '../model/types';

/** Satu-satunya sheet yang boleh dibaca. Sheet lain (termasuk "GPS DASHCAM") tidak pernah dibuka. */
export const SHEET_SUMBER = 'DB Pivot';
/** Header kolom ada di baris Excel ke-8. */
export const BARIS_HEADER = 8;

/**
 * Membaca file Excel yang dipilih pengguna dan mengubahnya menjadi data dashboard.
 * Implementasi parser + pembersihan data dikerjakan di Tahap 2.
 */
export async function readWorkbook(file: File): Promise<DataDashboard> {
  throw new Error(`Impor "${file.name}" belum tersedia: parser sheet "${SHEET_SUMBER}" dibuat di Tahap 2.`);
}
