import { useRef, useState } from 'react';
import { HALAMAN } from './pages';
import { readWorkbook } from './import/readWorkbook';

export default function App() {
  const [aktif, setAktif] = useState(HALAMAN[0].id);
  const [pesan, setPesan] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const Halaman = HALAMAN.find((h) => h.id === aktif)!.komponen;

  async function onPilihFile(file: File | undefined) {
    if (!file) return;
    try {
      await readWorkbook(file);
    } catch (e) {
      setPesan(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Dashboard Kendaraan MCS &amp; PJR</h1>
        <button onClick={() => inputRef.current?.click()}>Impor Excel</button>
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
        <Halaman />
      </main>
    </div>
  );
}
