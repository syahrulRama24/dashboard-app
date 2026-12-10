import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readWorkbook } from '../src/import/readWorkbook';
import type { DataDashboard } from '../src/model/types';

const HARI_INI = new Date(2026, 11, 10);
const contoh = () => new Blob([readFileSync(new URL('./fixtures/contoh-db-pivot.xlsx', import.meta.url))]);

describe('impor sheet DB Pivot (data contoh palsu)', async () => {
  const d: DataDashboard = await readWorkbook(contoh(), HARI_INI);

  it('membaca 4 unit dan melewati slot kosong serta legenda', () => {
    expect(d.units).toHaveLength(4);
    expect(d.units.map((u) => u.jenis)).toEqual(['PJR', 'MCS', 'MCS', 'PJR']);
    expect(d.kualitas.barisDilewati.map((b) => b.baris)).toEqual([13, 16]);
  });

  it('membersihkan kolom inti', () => {
    const [u1, u2, u3, u4] = d.units;
    expect(u1).toMatchObject({ ruas: 'TS Contoh A', hargaSatuan: 10_000_000, sisaBulan: 11, noPol: 'B 1234 ABC', tahunKendaraan: 2026 });
    expect(u2.hargaSatuan).toBe(12_400_000);
    expect(u3.hargaSatuan).toBeNull();
    expect(u4.hargaSatuan).toBe(13_000_000);
    expect(u4.tahunKendaraan).toBeNull();
  });

  it('membaca blok bulanan: PR/PO/GR sebagai nomor dokumen, tagihan sebagai angka', () => {
    expect(d.units[0].progres).toHaveLength(12);
    expect(d.units[0].progres[0]).toEqual({
      bulan: 'Jan', nomorKontrak: '001/SP-CONTOH/2024', nilaiKontrak: 10_000_000,
      pr: '1000000001', po: '4000000001', gr: '5000000001', tagihan: 10_000_000,
    });
    expect(d.units[0].progres[2]).toMatchObject({ bulan: 'Mar', pr: null });
  });

  it('menggabungkan ejaan penyedia yang berbeda', () => {
    expect(d.units[1]).toMatchObject({ penyedia: 'PT Contoh Satu', penyediaAsli: 'PT contoh satu' });
    expect(d.kualitas.penyediaDigabung).toEqual([{ asli: 'PT contoh satu', menjadi: 'PT Contoh Satu', jumlah: 1 }]);
  });

  it('mencatat masalah kualitas data', () => {
    expect(d.kualitas.noPolDuplikat).toEqual(['B 1234 ABC']);
    expect(d.units.map((u) => u.noPol)).toEqual(['B 1234 ABC', '1225201-B 1424 AZQ', 'PJR Jatim', 'B 1234 ABC']);
    expect(d.kualitas.nilaiGagalDibaca).toEqual([{ baris: 11, kolom: 'Harga Satuan Kontrak', nilai: 'Rp abc' }]);
    expect(d.kualitas.sisaBulanBerbeda).toEqual([]);
    expect(d.units[2].sisaBulan).toBe(30);
  });

  it('tidak membawa isi sheet GPS DASHCAM', () => {
    expect(JSON.stringify(d)).not.toContain('RAHASIA-TEST-123');
    expect(JSON.stringify(d)).not.toContain('akun-palsu');
  });
});

const fixture = (nama: string) => new Blob([readFileSync(new URL(`./fixtures/${nama}`, import.meta.url))]);

describe('pesan jelas untuk file yang salah', () => {
  it('bukan file Excel', async () => {
    await expect(readWorkbook(new Blob(['bukan excel']), HARI_INI)).rejects.toThrow(/tidak bisa dibaca/);
  });
  it('Excel tanpa sheet DB Pivot', async () => {
    await expect(readWorkbook(fixture('salah-tanpa-db-pivot.xlsx'), HARI_INI)).rejects.toThrow(/Sheet "DB Pivot" tidak ditemukan/);
  });
  it('header tidak di baris 8', async () => {
    await expect(readWorkbook(fixture('salah-header-bergeser.xlsx'), HARI_INI)).rejects.toThrow(/baris 8/);
  });
});
