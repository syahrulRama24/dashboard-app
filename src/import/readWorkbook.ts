import { readSheet } from 'read-excel-file/universal';
import type { DataDashboard } from '../model/types';
import { FormatTidakDikenali, mapDbPivot, type SheetRows } from './mapDbPivot';

export { BARIS_HEADER } from './mapDbPivot';

/** Satu-satunya sheet yang dibaca. Sel sheet lain (termasuk "GPS DASHCAM") tidak pernah diproses. */
export const SHEET_SUMBER = 'DB Pivot';

/** Membaca file Excel pilihan pengguna dan mengubahnya menjadi data dashboard. */
export async function readWorkbook(file: Blob & { name?: string }, hariIni = new Date()): Promise<DataDashboard> {
  let rows: SheetRows;
  try {
    rows = (await readSheet(file, SHEET_SUMBER)) as SheetRows;
  } catch (e) {
    const nama = e instanceof Error ? e.name : '';
    if (nama === 'SheetNotFoundError') {
      throw new FormatTidakDikenali(`Sheet "${SHEET_SUMBER}" tidak ditemukan di file ini.`);
    }
    throw new FormatTidakDikenali('File tidak bisa dibaca. Pastikan file berformat .xlsx dan tidak rusak.');
  }
  return mapDbPivot(rows, file.name ?? 'file.xlsx', hariIni);
}
