import { useEffect, useRef, useState } from 'react';
import { HALAMAN } from './pages';
import { readWorkbook } from './import/readWorkbook';
import { hapusData, muatData, simpanData } from './store/db';
import type { DataDashboard } from './model/types';
import LaporanKualitas from './components/LaporanKualitas';
import { DataProvider } from './store/DataContext';

const fmtWaktu = (d: Date) =>
  d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function App() {
  const [aktif, setAktif] = useState(HALAMAN[0].id);
  const [data, setData] = useState<DataDashboard | null>(null);
  const [laporan, setLaporan] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const Halaman = HALAMAN.find((h) => h.id === aktif)!.komponen;

  useEffect(() => {
    muatData()
      .then(({ data, usang }) => {
        setData(data);
        if (usang) setPesan('Aplikasi sudah diperbarui dan format data tersimpan berubah. Silakan klik Impor Excel sekali lagi.');
      })
      .catch(() => setPesan('Data tersimpan tidak bisa dimuat. Silakan impor ulang.'));
  }, []);

  useEffect(() => {
    document.title = `${HALAMAN.find((h) => h.id === aktif)!.judul} · Dashboard Kendaraan MCS & PJR`;
  }, [aktif]);

  async function onPilihFile(file: File | undefined) {
    if (!file) return;
    setMemuat(true);
    setPesan(null);
    try {
      const hasil = await readWorkbook(file);
      setData(hasil);
      setLaporan(true);
      await simpanData(hasil).catch(() => setPesan('Data berhasil dibaca tetapi tidak bisa disimpan di browser ini.'));
    } catch (e) {
      setPesan(e instanceof Error ? e.message : String(e));
    } finally {
      setMemuat(false);
    }
  }

  async function onHapus() {
    if (!data) return;
    await hapusData();
    setData(null);
    setLaporan(false);
  }

  const mcs = data?.units.filter((u) => u.jenis === 'MCS').length ?? 0;

  return (
    <DataProvider data={data}>
    <div className="app">
      <header className="topbar">
        <h1>Dashboard Kendaraan MCS &amp; PJR</h1>
        <div className="aksi">
          {data && (
            <span className="info-data" title={`Diimpor ${fmtWaktu(data.diimporPada)}`}>
              {data.namaFile} · {fmtWaktu(data.diimporPada)} · <b>{data.units.length} unit</b> ({mcs} MCS, {data.units.length - mcs} PJR)
            </span>
          )}
          {data && <button onClick={() => setLaporan((v) => !v)}>Laporan data</button>}
          {data && <button onClick={onHapus}>Hapus data</button>}
          <button className="utama" disabled={memuat} onClick={() => inputRef.current?.click()}>
            {memuat ? 'Membaca…' : 'Impor Excel'}
          </button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          hidden
          onChange={(e) => {
            void onPilihFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </header>
      <nav className="tabs">
        {HALAMAN.map((h) => (
          <button key={h.id} className={h.id === aktif ? 'active' : ''} onClick={() => setAktif(h.id)}>
            {h.judul}
          </button>
        ))}
      </nav>
      {pesan && <div className="notice">{pesan}</div>}
      <main>
        {data && laporan && <LaporanKualitas data={data} onTutup={() => setLaporan(false)} />}
        {!data && <div className="notice info">Belum ada data. Klik <b>Impor Excel</b> lalu pilih file "DATA KR MCS dan PJR.xlsx".</div>}
        <Halaman />
      </main>
      <footer className="footer">
        Dashboard Kendaraan MCS &amp; PJR · versi {__VERSI__} · build {__TANGGAL_BUILD__} · data diproses di browser ini dan tidak dikirim ke mana pun
      </footer>
    </div>
    </DataProvider>
  );
}
