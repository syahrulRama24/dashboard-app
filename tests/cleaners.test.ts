import { describe, expect, it } from 'vitest';
import { jenisKendaraan, kunciPenyedia, parseRupiah, parseSisaBulan, sisaBulanRumusExcel } from '../src/import/cleaners';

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

it('sisaBulanRumusExcel sama dengan INT((akhir - hari ini)/30)', () => {
  const hariIni = new Date(2026, 11, 10);
  expect(sisaBulanRumusExcel(hariIni, new Date('2027-11-30'))).toBe(11);
  expect(sisaBulanRumusExcel(hariIni, new Date('2027-12-31'))).toBe(12);
  expect(sisaBulanRumusExcel(hariIni, new Date('2029-05-31'))).toBe(30);
  expect(sisaBulanRumusExcel(hariIni, new Date('2029-01-31'))).toBe(26);
  expect(sisaBulanRumusExcel(hariIni, new Date('2026-12-31'))).toBe(0);
  expect(sisaBulanRumusExcel(hariIni, new Date('2026-11-30'))).toBe(-1);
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
