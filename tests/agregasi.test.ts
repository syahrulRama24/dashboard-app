import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hitungPer, keCsv, ringkasanKpi, urutTerbanyak } from '../src/analytics/agregasi';
import { readWorkbook } from '../src/import/readWorkbook';
import { FILTER_KOSONG, TAHUN_KOSONG, labelTahun, opsiFilter, terapkanFilter } from '../src/store/filter';

const blob = () => new Blob([readFileSync(new URL('./fixtures/contoh-db-pivot.xlsx', import.meta.url))]);

describe('agregasi Ringkasan Armada (data contoh palsu)', async () => {
  const { units } = await readWorkbook(blob(), new Date(2026, 11, 10));

  it('KPI', () => {
    expect(ringkasanKpi(units)).toEqual({ total: 4, mcs: 2, pjr: 2, ruas: 2, penyedia: 2 });
  });

  it('per penyedia, diurutkan terbanyak', () => {
    expect(urutTerbanyak(hitungPer(units, (u) => u.penyedia))).toEqual([
      { kunci: 'PT Contoh Satu', MCS: 1, PJR: 2, total: 3 },
      { kunci: 'PT Contoh Dua', MCS: 1, PJR: 0, total: 1 },
    ]);
  });

  it('per tahun, tahun kosong diberi label', () => {
    const rows = hitungPer(units, labelTahun);
    expect(rows.find((r) => r.kunci === TAHUN_KOSONG)).toEqual({ kunci: TAHUN_KOSONG, MCS: 0, PJR: 1, total: 1 });
    expect(rows.reduce((s, r) => s + r.total, 0)).toBe(4);
  });

  it('filter jenis, ruas, penyedia, tahun', () => {
    expect(terapkanFilter(units, FILTER_KOSONG)).toHaveLength(4);
    expect(terapkanFilter(units, { ...FILTER_KOSONG, jenis: 'MCS' }).map((u) => u.jenis)).toEqual(['MCS', 'MCS']);
    expect(terapkanFilter(units, { ...FILTER_KOSONG, ruas: ['TS Contoh B'] })).toHaveLength(2);
    expect(terapkanFilter(units, { ...FILTER_KOSONG, penyedia: ['PT Contoh Dua'], jenis: 'PJR' })).toHaveLength(0);
    expect(terapkanFilter(units, { ...FILTER_KOSONG, tahun: [TAHUN_KOSONG] })).toHaveLength(1);
  });

  it('opsi filter: tahun urut, "Tidak diisi" di akhir', () => {
    expect(opsiFilter(units).tahun).toEqual(['2024', '2025', '2026', TAHUN_KOSONG]);
  });
});

it('keCsv memakai pemisah ; dan meng-escape tanda kutip', () => {
  expect(keCsv(['A', 'B'], [['x;y', 1], ['a"b', 2]])).toBe('﻿A;B\r\n"x;y";1\r\n"a""b";2');
});
