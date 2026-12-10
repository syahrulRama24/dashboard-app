"""Membuat tests/fixtures/contoh-db-pivot.xlsx: data PALSU dengan struktur sama seperti
sheet "DB Pivot" asli. Jalankan: python3 tests/fixtures/buat_contoh.py (butuh openpyxl)."""
from datetime import datetime
from pathlib import Path
import openpyxl

BULAN = ["JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", "JULI", "AGUSTUS",
         "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"]
INTI = ["NO", None, "NAMA RUAS", "JENIS KENDARAAN OPERASIONAL", "VOLUME KR", "JUNIS KONTRAK",
        "NOMOR KONTRAK", "SATUAN", "AWAL PELAKSANAAN KONTRAK", "AKHIR PELAKSANAAN KONTRAK",
        "SISA BULAN \n (REAL TIME)", "PENYEDIA JASA", "TYPE KENDARAAN", "TAHUN KENDARAAN",
        "HARGA SATUAN KONTRAK", "NO POL ", "NO LAMBUNG", "HPS",
        "PERSENTASE HPS TERHADAP KONTRAK (%)", "LINK AKSES"]

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "DB Pivot"
ws["A2"] = "DATA CONTOH (PALSU) UNTUK TEST"
header = list(INTI)
for i, b in enumerate(BULAN):
    ws.cell(row=7, column=len(header) + 1, value=b)
    blok = ["NOMOR KONTRAK", "NILAI KONTRAK", "PR", "PO", "GR", "TAGIHAN"]
    if b == "MARET":
        blok = ["NOMOR KONTRAK", "NILAI KONTRAK", "PENAWARAN", "PR", "PO", "GR", "TAGIHAN"]
    header += blok
header += ["BEBAN PER - RUAS", "KETERANGAN", "STATUS"]
for c, v in enumerate(header, 1):
    ws.cell(row=8, column=c, value=v)

def unit(baris, no, ruas, jenis, vol, penyedia, harga, sisa, akhir, nopol, tahun, jan=None):
    nilai = [no, 1, ruas, jenis, vol, "SPK", "001/SP-CONTOH/2024", "Unit", datetime(2024, 1, 1),
             akhir, sisa, penyedia, "Mobil Contoh", tahun, harga, nopol, "LMB-1", None, None, None]
    for c, v in enumerate(nilai, 1):
        ws.cell(row=baris, column=c, value=v)
    if jan:
        for c, v in enumerate(jan, len(INTI) + 1):
            ws.cell(row=baris, column=c, value=v)

MCS, PJR = "MCS (Mobile Customer Service)", "PJR (Patroli Jalan Raya)"
unit(9, 1, "TS Contoh A", PJR, 1, "PT Contoh Satu", "Rp 10,000,000", "11 Bulan",
     datetime(2027, 11, 30), "B 1234 ABC", 2026,
     jan=["001/SP-CONTOH/2024", 10000000, 1000000001, 4000000001, 5000000001, "Rp 10,000,000"])
unit(10, None, "TS Contoh A", MCS, 1, "PT contoh  satu", "Rp 12.400.000", "11 Bulan",
     datetime(2027, 11, 30), "1225201-B 1424 AZQ", 2025,
     jan=["001/SP-CONTOH/2024", 12400000, 1000000002, None, None, 1000309094])
unit(11, 2, "TS Contoh B", MCS, 1, "PT Contoh Dua", "Rp abc", "30 Bulan",
     datetime(2029, 5, 31), "PJR Jatim", 2024)
unit(12, None, "TS Contoh B", PJR, 1, "PT Contoh Satu", 13000000, "0 Bulan",
     datetime(2026, 12, 31), "B 1234 ABC", None)
# Slot ruas tanpa data unit
for c, v in enumerate([3, 1, "TS Contoh C", MCS], 1):
    ws.cell(row=13, column=c, value=v)
# Legenda di bawah tabel
ws.cell(row=16, column=2, value="Tersedia DMS Mobile")

gps = wb.create_sheet("GPS DASHCAM")
gps["A1"] = "USERNAME"
gps["B1"] = "PASSWORD"
gps["A2"] = "akun-palsu"
gps["B2"] = "RAHASIA-TEST-123"

wb.save(Path(__file__).with_name("contoh-db-pivot.xlsx"))

# File salah untuk uji pesan error
salah = openpyxl.Workbook()
salah.active.title = "Sheet1"
salah.active["A1"] = "bukan data dashboard"
salah.save(Path(__file__).with_name("salah-tanpa-db-pivot.xlsx"))

geser = openpyxl.load_workbook(Path(__file__).with_name("contoh-db-pivot.xlsx"))
geser["DB Pivot"].insert_rows(1, 2)  # header pindah ke baris 10
geser.save(Path(__file__).with_name("salah-header-bergeser.xlsx"))
