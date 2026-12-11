import { useEffect, useRef, useState } from 'react';
import { HALAMAN } from './pages';
import { readWorkbook } from './import/readWorkbook';
import { hapusData, muatData, simpanData } from './store/db';
import type { DataDashboard } from './model/types';
import LaporanKualitas from './components/LaporanKualitas';
import { DataProvider } from './store/DataContext';
import Ikon from './components/Ikon';

const fmtWaktu = (d: Date) =>
  d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function App() {
  const [aktif, setAktif] = useState(HALAMAN[0].id);
  const [data, setData] = useState<DataDashboard | null>(null);
  const [laporan, setLaporan] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [cari, setCari] = useState('');
  const [menuTerbuka, setMenuTerbuka] = useState(false);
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
  const k = data?.kualitas;
  const jumlahMasalah = k
    ? k.barisDilewati.length + k.noPolDuplikat.length + k.nilaiGagalDibaca.length + k.unitTanpaPenyedia.length + k.sisaBulanBerbeda.length + (k.tagihanJanggal?.length ?? 0)
    : 0;
  const halamanAktif = HALAMAN.find((h) => h.id === aktif)!;

  function onCari(teks: string) {
    setCari(teks);
    if (teks && aktif !== 'unit') setAktif('unit');
  }

  return (
    <DataProvider data={data} cari={cari} setCari={setCari}>
    <div className={`app ${menuTerbuka ? 'menu-terbuka' : ''}`}>
      <aside className="sidebar">
        <div className="profil">
          <div className="profil-avatar" aria-hidden>KR</div>
          <div className="profil-nama">Kendaraan MCS &amp; PJR</div>
          <div className="profil-sub">Dashboard sewa kendaraan operasional</div>
          {data ? (
            <div className="info-data" title={`Diimpor ${fmtWaktu(data.diimporPada)}`}>
              <div className="info-file">{data.namaFile}</div>
              <div>{fmtWaktu(data.diimporPada)}</div>
              <div><b>{data.units.length} unit</b> ({mcs} MCS, {data.units.length - mcs} PJR)</div>
            </div>
          ) : (
            <div className="info-kosong">Belum ada data</div>
          )}
        </div>
        <nav className="menu" aria-label="Halaman">
          {HALAMAN.map((h) => (
            <button
              key={h.id}
              className={h.id === aktif ? 'active' : ''}
              aria-current={h.id === aktif ? 'page' : undefined}
              title={h.judul}
              onClick={() => {
                setAktif(h.id);
                setMenuTerbuka(false);
              }}
            >
              <Ikon nama={h.ikon} />
              <span>{h.judul}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-kaki">versi {__VERSI__}</div>
      </aside>
      <div className="konten">
        <header className="topbar">
          <button className="ikon-btn menu-btn" aria-label="Menu" onClick={() => setMenuTerbuka((v) => !v)}>
            <Ikon nama="menu" />
          </button>
          <h1>{halamanAktif.judul}</h1>
          <div className="aksi">
            {data && (
              <label className="cari-global">
                <input type="search" placeholder="Cari no pol, lambung, ruas…" value={cari} onChange={(e) => onCari(e.target.value)} aria-label="Cari unit" />
                <Ikon nama="cari" ukuran={16} />
              </label>
            )}
            {data && (
              <button className={`ikon-btn ${laporan ? 'aktif' : ''}`} aria-label="Laporan data" title="Laporan data" onClick={() => setLaporan((v) => !v)}>
                <Ikon nama="lonceng" />
                {jumlahMasalah > 0 && <span className="titik-badge">{jumlahMasalah > 99 ? '99+' : jumlahMasalah}</span>}
              </button>
            )}
            {data && (
              <button className="ikon-btn" aria-label="Hapus data" title="Hapus data" onClick={onHapus}>
                <Ikon nama="hapus" />
              </button>
            )}
            <button className="utama" disabled={memuat} onClick={() => inputRef.current?.click()}>
              <Ikon nama="impor" ukuran={16} />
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
      {menuTerbuka && <div className="menu-latar" onClick={() => setMenuTerbuka(false)} />}
    </div>
    </DataProvider>
  );
}
