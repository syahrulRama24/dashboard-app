import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HALAMAN = pathToUrl('../dist/index.html');
const CONTOH = fileURLToPath(new URL('../tests/fixtures/contoh-db-pivot.xlsx', import.meta.url));
const SALAH = fileURLToPath(new URL('../tests/fixtures/salah-tanpa-db-pivot.xlsx', import.meta.url));

function pathToUrl(rel: string) {
  return new URL(rel, import.meta.url).href;
}

async function bukaDanImpor(page: Page, errors: string[]) {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(HALAMAN);
  await page.locator('input[type=file]').setInputFiles(CONTOH);
  await expect(page.locator('.laporan')).toBeVisible();
}

test('impor, lima halaman, filter lintas halaman, simpan & hapus', async ({ page }) => {
  const errors: string[] = [];
  await bukaDanImpor(page, errors);
  await expect(page.locator('.info-data')).toContainText('4 unit (2 MCS, 2 PJR)');
  await expect(page.locator('.laporan')).toContainText('Tagihan janggal');
  await page.getByRole('button', { name: 'Tutup' }).click();

  // Ringkasan Armada
  await expect(page.locator('.kpi-nilai').first()).toHaveText('4');
  await expect(page).toHaveTitle(/Ringkasan Armada/);

  // Filter MCS berlaku di halaman lain
  await page.locator('.segmen').getByRole('button', { name: 'MCS' }).click();
  await expect(page.locator('.kpi-nilai').first()).toHaveText('2');

  await page.locator('.menu').getByRole('button', { name: 'Biaya Sewa' }).click();
  await expect(page.locator('.kpi-nilai').first()).toHaveText('Rp 12,4 jt');

  await page.locator('.menu').getByRole('button', { name: 'Jadwal Kontrak Berakhir' }).click();
  await expect(page.locator('.kpi-nilai').nth(2)).toHaveText('1'); // ≤ 12 bulan, MCS saja

  await page.getByRole('button', { name: 'Reset filter' }).click();
  await page.locator('.menu').getByRole('button', { name: 'Progres Pengadaan' }).click();
  await expect(page.locator('.kpi-nilai').first()).toHaveText('2'); // unit aktif Jan

  // Kotak cari di top bar langsung membuka Detail Unit dengan kata kunci yang sama.
  await page.locator('.cari-global input').fill('B 1234');
  await expect(page.locator('.topbar h1')).toHaveText('Detail Unit');
  await expect(page.locator('main input.cari')).toHaveValue('B 1234');
  await expect(page.locator('tr.baris-klik')).toHaveCount(2);
  await page.locator('tr.baris-klik').first().click();
  await expect(page.getByRole('dialog')).toContainText('Riwayat 2026');
  await page.getByRole('dialog').getByRole('button', { name: 'Tutup' }).click();

  // Ekspor CSV
  const unduh = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Ekspor CSV' }).click();
  const csv = readFileSync(await (await unduh).path(), 'utf8');
  expect(csv).toContain('Ruas;Jenis;Penyedia');
  expect(csv.split('\r\n')).toHaveLength(3); // header + 2 unit hasil pencarian

  // Data tetap ada setelah reload
  await page.reload();
  await expect(page.locator('.info-data')).toContainText('4 unit');

  // Hapus data
  await page.getByRole('button', { name: 'Hapus data' }).click();
  await expect(page.locator('.info-data')).toHaveCount(0);
  await expect(page.getByText('Belum ada data.')).toBeVisible();

  expect(errors).toEqual([]);
});

test('file tanpa sheet DB Pivot menampilkan pesan jelas', async ({ page }) => {
  await page.goto(HALAMAN);
  await page.locator('input[type=file]').setInputFiles(SALAH);
  await expect(page.locator('.notice').first()).toContainText('Sheet "DB Pivot" tidak ditemukan');
});

test('tidak ada data dari sheet GPS DASHCAM yang tersimpan', async ({ page }) => {
  await bukaDanImpor(page, []);
  const isi = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        const req = indexedDB.open('dashboard-kendaraan');
        req.onsuccess = () => {
          const g = req.result.transaction('data').objectStore('data').get('aktif');
          g.onsuccess = () => resolve(JSON.stringify(g.result));
        };
      }),
  );
  expect(isi).toContain('TS Contoh A');
  expect(isi).not.toContain('RAHASIA-TEST-123');
});
