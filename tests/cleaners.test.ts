import { describe, expect, it } from 'vitest';
import { bulanPenuh, jenisKendaraan, kunciPenyedia, normalisasiNoPol, parseRupiah, parseSisaBulan } from '../src/import/cleaners';

describe('parseRupiah', () => {
  it.each([
    ['Rp 10,000,000', 10_000_000],
    ['Rp10.000.000', 10_000_000],
    ['Rp 12,400,000.00', 12_400_000],
    [13_300_000, 13_300_000],
    ['  ', null],
    [null, null],
    ['-', null],
  ])('%j → %j', (input, hasil) => expect(parseRupiah(input)).toBe(hasil));

  it('teks tidak valid → NaN', () => expect(parseRupiah('Rp abc')).toBeNaN());
});

it('parseSisaBulan', () => {
  expect(parseSisaBulan('11 Bulan')).toBe(11);
  expect(parseSisaBulan('0 Bulan')).toBe(0);
  expect(parseSisaBulan(null)).toBeNull();
});

it('bulanPenuh seperti DATEDIF "m", minimal 0', () => {
  const hariIni = new Date('2026-12-10');
  expect(bulanPenuh(hariIni, new Date('2027-11-30'))).toBe(11);
  expect(bulanPenuh(hariIni, new Date('2027-12-31'))).toBe(12);
  expect(bulanPenuh(hariIni, new Date('2026-12-31'))).toBe(0);
  expect(bulanPenuh(hariIni, new Date('2025-01-01'))).toBe(0);
});

it('jenisKendaraan', () => {
  expect(jenisKendaraan('MCS (Mobile Customer Service)')).toBe('MCS');
  expect(jenisKendaraan('PJR (Patroli Jalan Raya)')).toBe('PJR');
  expect(jenisKendaraan('Tersedia DMS Mobile')).toBeNull();
});

it('kunciPenyedia menyamakan huruf besar/kecil dan spasi', () => {
  expect(kunciPenyedia('PT pesona Lintang  Kemukus')).toBe(kunciPenyedia('PT Pesona Lintang Kemukus'));
  expect(kunciPenyedia('PT. Pulo Airbiru')).toBe(kunciPenyedia('PT Pulo Airbiru'));
});

describe('normalisasiNoPol', () => {
  it.each([
    ['B 1447 UAJ', 'B 1447 UAJ', null],
    ['b1447uaj', 'B 1447 UAJ', null],
    ['1225201-B 1424 AZQ', 'B 1424 AZQ', '1225201-B 1424 AZQ'],
    ['1225205 - B 1433 AZQ', 'B 1433 AZQ', '1225205 - B 1433 AZQ'],
    ['PJR Jateng VII', null, 'PJR Jateng VII'],
    ['PJR Jatim 409', null, 'PJR Jatim 409'],
    ['12734-VII', null, '12734-VII'],
    [null, null, null],
  ])('%j', (input, noPol, label) => expect(normalisasiNoPol(input)).toEqual({ noPol, label }));
});
