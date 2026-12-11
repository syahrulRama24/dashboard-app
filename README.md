# Dashboard Kendaraan MCS & PJR

Dashboard sewa kendaraan operasional **MCS** (Mobile Customer Service) dan **PJR** (Patroli Jalan Raya)
per ruas tol, dengan data dari file Excel "DATA KR MCS dan PJR.xlsx".

- Berjalan **di browser** (Chrome/Edge), tanpa install dan tanpa hak admin.
- File Excel **dibaca di komputer Anda sendiri** dan tidak pernah diunggah ke mana pun.
- Hanya sheet **DB Pivot** yang dibaca. Isi sheet lain, termasuk "GPS DASHCAM", tidak diproses dan tidak disimpan.

![Ringkasan Armada (data contoh)](docs/ringkasan-armada.png)

## Cara membuka

| Cara | Langkah |
|---|---|
| **Online** | Buka **https://syahrulrama24.github.io/dashboard-app/** |
| **Offline** | Buka halaman [Releases](https://github.com/syahrulRama24/dashboard-app/releases), unduh `dashboard.html` dari rilis terbaru, lalu klik dua kali file tersebut. Bisa dibagikan lewat email/WA/flashdisk. |

Lalu klik **Impor Excel** dan pilih file Excel. Data tersimpan di browser itu, jadi saat dashboard dibuka lagi
data terakhir langsung tampil. Setiap orang yang membuka link/file perlu mengimpor Excel-nya sendiri.

## Update data bulanan
1. Perbarui file Excel seperti biasa (struktur sheet DB Pivot jangan diubah: header tetap di baris 8).
2. Buka dashboard, klik **Impor Excel**, pilih file terbaru. Data lama otomatis diganti.
3. Cek **Laporan data** untuk melihat apakah ada isian yang perlu dikoreksi.

## Isi halaman
| Halaman | Isi |
|---|---|
| **Ringkasan Armada** | Total unit, MCS/PJR, jumlah ruas & penyedia; donut komposisi MCS/PJR, batang unit per penyedia, kolom per tahun kendaraan, treemap unit per ruas; tabel per ruas. |
| **Biaya Sewa** | Biaya sewa per bulan (harga satuan × unit), rata-rata harga; grafik kombinasi nilai kontrak (batang) + tagihan (garis), area kumulatif, donut porsi per penyedia, sebaran harga, treemap biaya per ruas, scatter harga vs HPS. |
| **Jadwal Kontrak Berakhir** | Jumlah unit yang kontraknya berakhir ≤ 3/6/12 bulan, area timeline akhir kontrak, heatmap ruas × kuartal berakhir, daftar kontrak dengan status. |
| **Progres Pengadaan** | Per bulan: funnel PR → PO → GR → ditagih, area 100% status per bulan, heatmap progres per ruas, daftar unit yang belum sampai GR. |
| **Detail Unit** | Tabel semua unit (cari, urutkan, ekspor). Klik baris untuk detail, gauge sisa bulan kontrak, garis status pengadaan 12 bulan, dan nomor baris di Excel. |

Menu halaman ada di **sidebar kiri** (di layar kecil buka lewat tombol ☰). **Kotak cari** di bar atas langsung membuka Detail Unit.
**Filter** di atas halaman (Jenis, Ruas, Penyedia, Tahun) berlaku di semua halaman. Klik bar/potongan/kotak di grafik juga memfilter.
Semua tabel bisa diekspor ke **CSV** (langsung terbuka rapi di Excel).

### Arti angka & status
- **Sisa bulan** memakai rumus yang sama dengan Excel: `INT((Akhir kontrak − hari ini) / 30)`. Negatif = sudah berakhir.
- **Status pengadaan** per unit per bulan, dari kolom yang terisi: *Belum PR* → *PR* → *PO* → *GR* → *Tertagih*.
  Bulan tanpa NILAI KONTRAK dianggap tidak aktif dan tidak dihitung.
- **NO POL** ditampilkan apa adanya (teks bebas).

## Laporan data
Setelah impor, panel **Laporan data** menampilkan temuan yang perlu dicek di Excel:
baris yang dilewati (slot kosong, legenda), nama penyedia yang digabung (beda huruf besar/kecil),
isi NO POL yang sama di beberapa unit, nilai rupiah yang gagal dibaca, dan **tagihan janggal**
(nilai > 10× harga satuan, biasanya nomor dokumen yang terisi di kolom TAGIHAN; tidak ikut dijumlahkan).

![Laporan data (data contoh)](docs/laporan-data.png)

## Tanya jawab
- **Dashboard kosong setelah dibuka di komputer lain?** Data disimpan per browser. Impor Excel sekali di browser tersebut.
- **Muncul pesan "format data tersimpan berubah"?** Aplikasi baru diperbarui. Klik Impor Excel sekali lagi.
- **Muncul pesan "Sheet DB Pivot tidak ditemukan" / "baris 8"?** Pastikan file yang dipilih benar dan header tabel DB Pivot tetap di baris 8.
- **Ingin menghapus data dari browser?** Klik **Hapus data**.

---

## Untuk pengembang
Butuh Node.js 22.

```bash
npm install
npm run dev        # mode pengembangan di http://localhost:5173
npm test           # unit test (Vitest)
npm run build      # hasil: dist/index.html (satu file)
npm run e2e        # uji end-to-end (Playwright) terhadap dist/index.html; jalankan build dulu
```

Teknologi: React + TypeScript + Vite, read-excel-file (baca Excel), ECharts (grafik), TanStack Table (tabel),
vite-plugin-singlefile (gabung jadi satu HTML).

```
src/import/      baca Excel → data bersih (sheet DB Pivot, header baris 8)
src/model/       tipe data (Unit, ProgresBulanan, LaporanKualitas, VERSI_SKEMA)
src/analytics/   perhitungan ringkasan, biaya, kontrak, pengadaan
src/store/       data aktif, filter global, simpan ke IndexedDB
src/components/  komponen UI bersama (grafik, filter, tabel)
src/pages/       5 halaman dashboard
tests/           unit test; tests/fixtures berisi Excel contoh PALSU (buat ulang: python3 tests/fixtures/buat_contoh.py)
e2e/             uji end-to-end Playwright
```

**Rilis:** buat rilis baru di halaman Releases (tag mis. `v1.1.0`); workflow otomatis melampirkan `dashboard.html`.
Setiap merge ke `main` otomatis memperbarui GitHub Pages. Naikkan `VERSI_SKEMA` di `src/model/types.ts` bila bentuk data berubah.

**Jangan commit file Excel asli** (`*.xlsx` sudah di-.gitignore, kecuali data contoh di `tests/fixtures`).
