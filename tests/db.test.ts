import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { hapusData, muatData, simpanData } from '../src/store/db';
import type { DataDashboard } from '../src/model/types';

it('menyimpan, memuat, dan menghapus data di IndexedDB', async () => {
  const data = { namaFile: 'x.xlsx', diimporPada: new Date('2026-12-10'), units: [], kualitas: {} } as unknown as DataDashboard;
  expect(await muatData()).toBeNull();
  await simpanData(data);
  const dimuat = await muatData();
  expect(dimuat?.namaFile).toBe('x.xlsx');
  expect(dimuat?.diimporPada).toBeInstanceOf(Date);
  await hapusData();
  expect(await muatData()).toBeNull();
});
