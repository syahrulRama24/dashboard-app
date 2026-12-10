# Dashboard Kendaraan MCS & PJR

Dashboard sewa kendaraan operasional (MCS & PJR) yang datanya diimpor dari file Excel
"DATA KR MCS dan PJR.xlsx". Aplikasi dibangun menjadi **satu file `dashboard.html`**
yang berjalan **offline** di Chrome/Edge: tidak perlu install, tidak perlu hak admin,
dan data Excel tidak pernah keluar dari komputer.

## Cara pakai & berbagi
**Online:** buka **https://syahrulrama24.github.io/dashboard-app/**, klik **Impor Excel**, pilih file Excel.
Link ini bisa dibagikan ke siapa saja. Yang dipublikasikan hanya aplikasinya: file Excel tidak pernah
diunggah, jadi setiap orang perlu mengimpor file Excel miliknya sendiri. Data tersimpan di browser masing-masing.
Halaman diperbarui otomatis setiap ada perubahan yang di-merge ke `main`.

**Offline:** unduh `dashboard.html` (tab *Actions* → workflow *Build dashboard.html* terbaru → artifact
`dashboard-html`), klik dua kali, lalu **Impor Excel**.

> Hanya sheet **DB Pivot** yang dibaca. Isi sheet lain, termasuk "GPS DASHCAM", tidak diproses dan tidak disimpan.

Setelah impor, data disimpan di browser (IndexedDB) sehingga tetap ada saat dashboard dibuka lagi.
Tombol **Laporan data** menampilkan temuan kualitas data (baris dilewati, penyedia digabung, isi NO POL
yang sama, nilai gagal dibaca, sisa bulan berbeda). **Hapus data** menghapus data dari browser.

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
tests/           unit test; tests/fixtures berisi Excel contoh PALSU (buat ulang: python3 tests/fixtures/buat_contoh.py)
```

**Jangan commit file Excel asli** (`*.xlsx` sudah di-.gitignore). Test memakai data contoh anonim.
