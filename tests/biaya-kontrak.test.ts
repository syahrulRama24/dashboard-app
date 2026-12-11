import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { biayaPer, kpiBiaya, perBulan, sebaranHarga, unitDenganHps } from '../src/analytics/biaya';
import { daftarKontrak, kpiKontrak, ruasPerKuartalAkhir, statusKontrak, timelineAkhir, timelineAkhirKontinu } from '../src/analytics/kontrak';
import { readWorkbook } from '../src/import/readWorkbook';

const blob = () => new Blob([readFileSync(new URL('./fixtures/contoh-db-pivot.xlsx', import.meta.url))]);

describe('biaya & kontrak (data contoh palsu)', async () => {
  const d = await readWorkbook(blob(), new Date(2026, 11, 10));
  const { units } = d;

  it('tagihan janggal ditandai dan tidak dijumlahkan', () => {
    expect(d.kualitas.tagihanJanggal).toEqual([{ baris: 10, bulan: 'Jan', nilai: 1000309094 }]);
    expect(units[1].progres[0].tagihan).toBeNull();
    expect(perBulan(units, 'tagihan')[0]).toEqual({ kunci: 'Jan', MCS: 0, PJR: 10_000_000, total: 10_000_000 });
  });

  it('nilai kontrak per bulan Jan–Des', () => {
    const rows = perBulan(units, 'nilaiKontrak');
    expect(rows).toHaveLength(12);
    expect(rows[0]).toEqual({ kunci: 'Jan', MCS: 12_400_000, PJR: 10_000_000, total: 22_400_000 });
    expect(rows[1].total).toBe(0);
  });

  it('KPI biaya', () => {
    expect(kpiBiaya(units)).toEqual({
      biayaBulanan: 10_000_000 + 12_400_000 + 13_000_000,
      tanpaHarga: 1,
      rataMcs: 12_400_000,
      rataPjr: 11_500_000,
      nilaiKontrakTahun: 22_400_000,
      tagihanTahun: 10_000_000,
    });
  });

  it('biaya per penyedia & sebaran harga', () => {
    expect(biayaPer(units, (u) => u.penyedia)).toContainEqual({ kunci: 'PT Contoh Satu', MCS: 12_400_000, PJR: 23_000_000, total: 35_400_000 });
    expect(sebaranHarga(units).map((r) => [r.kunci, r.total])).toEqual([['10–11 jt', 1], ['12–13 jt', 1], ['13–14 jt', 1]]);
    expect(unitDenganHps(units)).toHaveLength(0);
  });

  it('status & KPI kontrak', () => {
    expect([statusKontrak(-1), statusKontrak(0), statusKontrak(4), statusKontrak(12), statusKontrak(30), statusKontrak(null)]).toEqual([
      'Sudah berakhir', '≤ 3 bulan', '≤ 6 bulan', '≤ 12 bulan', '> 12 bulan', 'Tanpa tanggal',
    ]);
    // Sisa bulan contoh: 11, 11, 30, 0
    expect(kpiKontrak(units)).toEqual({ berakhir: 0, dalam3: 1, dalam6: 1, dalam12: 3 });
  });

  it('timeline akhir kontrak kronologis', () => {
    expect(timelineAkhir(units).map((r) => [r.kunci, r.total])).toEqual([['Des 2026', 1], ['Nov 2027', 2], ['Mei 2029', 1]]);
  });

  it('timeline kontinu mengisi bulan kosong dengan 0', () => {
    const t = timelineAkhirKontinu(units);
    expect(t[0].kunci).toBe('Des 2026');
    expect(t.at(-1)!.kunci).toBe('Mei 2029');
    expect(t).toHaveLength(30);
    expect(t.reduce((s, r) => s + r.total, 0)).toBe(4);
    expect(t.find((r) => r.kunci === 'Nov 2027')!.total).toBe(2);
    expect(t.find((r) => r.kunci === 'Jan 2027')!.total).toBe(0);
  });

  it('heatmap ruas × kuartal akhir kontrak', () => {
    const p = ruasPerKuartalAkhir(units);
    expect(p.kolom[0]).toBe('K4 2026');
    expect(p.kolom.at(-1)).toBe('K2 2029');
    expect(p.nilai.reduce((s, n) => s + n[2], 0)).toBe(4);
    expect(p.ruas).toHaveLength(2);
  });

  it('daftar kontrak dikelompokkan per nomor + penyedia, urut sisa bulan', () => {
    const k = daftarKontrak(units);
    expect(k.map((x) => [x.penyedia, x.mcs + x.pjr, x.sisaBulan, x.status])).toEqual([
      ['PT Contoh Satu', 3, 0, '≤ 3 bulan'],
      ['PT Contoh Dua', 1, 30, '> 12 bulan'],
    ]);
  });
});
