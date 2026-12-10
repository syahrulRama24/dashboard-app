import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { hapusData, muatData, simpanData } from '../src/store/db';
import { VERSI_SKEMA, type DataDashboard } from '../src/model/types';

const contoh = (versiSkema: number) =>
  ({ versiSkema, namaFile: 'x.xlsx', diimporPada: new Date('2026-12-10'), units: [], kualitas: {} }) as unknown as DataDashboard;

it('menyimpan, memuat, dan menghapus data di IndexedDB', async () => {
  expect(await muatData()).toEqual({ data: null, usang: false });
  await simpanData(contoh(VERSI_SKEMA));
  const { data } = await muatData();
  expect(data?.namaFile).toBe('x.xlsx');
  expect(data?.diimporPada).toBeInstanceOf(Date);
  await hapusData();
  expect(await muatData()).toEqual({ data: null, usang: false });
});

it('data dari versi lama ditandai usang dan tidak dipakai', async () => {
  await simpanData(contoh(1));
  expect(await muatData()).toEqual({ data: null, usang: true });
  await hapusData();
});
