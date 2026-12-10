import { describe, expect, it } from 'vitest';
import { HALAMAN } from '../src/pages';
import { SHEET_SUMBER, BARIS_HEADER } from '../src/import/readWorkbook';

describe('struktur aplikasi', () => {
  it('memiliki 5 halaman sesuai plan', () => {
    expect(HALAMAN.map((h) => h.judul)).toEqual([
      'Ringkasan Armada',
      'Biaya Sewa',
      'Jadwal Kontrak Berakhir',
      'Progres Pengadaan',
      'Detail Unit',
    ]);
  });

  it('hanya membaca sheet DB Pivot dengan header baris 8', () => {
    expect(SHEET_SUMBER).toBe('DB Pivot');
    expect(BARIS_HEADER).toBe(8);
  });
});
