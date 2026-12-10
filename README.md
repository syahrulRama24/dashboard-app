# Dashboard Kendaraan MCS & PJR

Dashboard sewa kendaraan operasional (MCS & PJR) yang datanya diimpor dari file Excel
"DATA KR MCS dan PJR.xlsx". Aplikasi dibangun menjadi **satu file `dashboard.html`**
yang berjalan **offline** di Chrome/Edge: tidak perlu install, tidak perlu hak admin,
dan data Excel tidak pernah keluar dari komputer.

## Cara pakai (pengguna)
1. Unduh `dashboard.html` (dari tab *Actions* → build terbaru → artifact `dashboard-html`).
2. Klik dua kali file tersebut, lalu klik **Impor Excel** dan pilih file Excel.

> Hanya sheet **DB Pivot** yang dibaca. Sheet lain, termasuk "GPS DASHCAM", tidak pernah dibuka.

## Halaman
Ringkasan Armada · Biaya Sewa · Jadwal Kontrak Berakhir · Progres Pengadaan (PR/PO/GR/Tagihan) · Detail Unit

## Pengembangan
Butuh Node.js 22.

```bash
npm install
npm run dev      # mode pengembangan di http://localhost:5173
npm test         # unit test (Vitest)
npm run build    # hasil: dist/index.html (satu file)
```

Teknologi: React + TypeScript + Vite, ECharts (grafik), TanStack Table (tabel),
vite-plugin-singlefile (gabung jadi satu HTML).

Struktur:
```
src/import/      baca Excel → data bersih (sheet DB Pivot, header baris 8)
src/model/       tipe data (Unit, ProgresBulanan, LaporanKualitas)
src/store/       data aktif, filter global, simpan ke IndexedDB
src/components/  komponen UI bersama
src/pages/       5 halaman dashboard
tests/           unit test
```

**Jangan commit file Excel asli** (`*.xlsx` sudah di-.gitignore). Test memakai data contoh anonim.
