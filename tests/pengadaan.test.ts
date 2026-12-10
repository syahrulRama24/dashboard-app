import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bulanBawaan, funnel, hitungStatus, statusPengadaan, statusPerBulan, statusPerRuas, unitTertahan } from '../src/analytics/pengadaan';
import { readWorkbook } from '../src/import/readWorkbook';

const p = (x: Partial<Record<'nilaiKontrak' | 'tagihan', number | null> & Record<'pr' | 'po' | 'gr', string | null>>) => ({
  bulan: 'Jan' as const, nomorKontrak: null, nilaiKontrak: 1, pr: null, po: null, gr: null, tagihan: null, ...x,
});

it('statusPengadaan mengikuti kolom yang terisi', () => {
  expect(statusPengadaan(p({ nilaiKontrak: null, pr: '1' }))).toBe('Tidak aktif');
  expect(statusPengadaan(p({}))).toBe('Belum PR');
  expect(statusPengadaan(p({ pr: '1' }))).toBe('PR');
  expect(statusPengadaan(p({ pr: '1', po: '4' }))).toBe('PO');
  expect(statusPengadaan(p({ pr: '1', po: '4', gr: '5' }))).toBe('GR');
  expect(statusPengadaan(p({ pr: '1', po: '4', gr: '5', tagihan: 10 }))).toBe('Tertagih');
  expect(statusPengadaan(undefined)).toBe('Tidak aktif');
});

describe('pengadaan (data contoh palsu)', async () => {
  const { units } = await readWorkbook(new Blob([readFileSync(new URL('./fixtures/contoh-db-pivot.xlsx', import.meta.url))]), new Date(2026, 11, 10));
  // Jan: unit 1 lengkap + tagihan → Tertagih; unit 2 PR saja (tagihan janggal dibuang) → PR; unit 3 & 4 tanpa nilai kontrak → Tidak aktif

  it('hitung status & funnel bulan Jan', () => {
    const h = hitungStatus(units, 0);
    expect(h).toEqual({ 'Belum PR': 0, PR: 1, PO: 0, GR: 0, Tertagih: 1, aktif: 2 });
    expect(funnel(h)).toEqual({ aktif: 2, pr: 2, po: 1, gr: 1, tertagih: 1 });
  });

  it('per bulan & per ruas', () => {
    expect(statusPerBulan(units)[1].aktif).toBe(0);
    expect(statusPerRuas(units, 0)).toEqual([{ ruas: 'TS Contoh A', 'Belum PR': 0, PR: 1, PO: 0, GR: 0, Tertagih: 1, aktif: 2, persenGr: 50 }]);
  });

  it('unit tertahan & bulan bawaan', () => {
    expect(unitTertahan(units, 0).map((x) => [x.unit.barisExcel, x.status])).toEqual([[10, 'PR']]);
    expect(bulanBawaan(units, new Date(2026, 11, 10))).toBe(0);
  });
});
