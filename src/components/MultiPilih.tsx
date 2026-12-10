import { useState } from 'react';

interface Props {
  label: string;
  opsi: string[];
  terpilih: string[];
  onUbah: (v: string[]) => void;
}

/** Dropdown pilih-banyak dengan kotak centang dan pencarian. */
export default function MultiPilih({ label, opsi, terpilih, onUbah }: Props) {
  const [cari, setCari] = useState('');
  const tampil = opsi.filter((o) => o.toLowerCase().includes(cari.toLowerCase()));
  const ringkas = terpilih.length === 0 ? 'Semua' : terpilih.length === 1 ? terpilih[0] : `${terpilih.length} dipilih`;
  const ubah = (o: string) => onUbah(terpilih.includes(o) ? terpilih.filter((x) => x !== o) : [...terpilih, o]);
  return (
    <details className="multipilih">
      <summary>
        <span className="muted">{label}:</span> {ringkas}
      </summary>
      <div className="multipilih-panel">
        {opsi.length > 8 && <input type="search" placeholder="Cari…" value={cari} onChange={(e) => setCari(e.target.value)} />}
        <div className="multipilih-daftar">
          {tampil.map((o) => (
            <label key={o}>
              <input type="checkbox" checked={terpilih.includes(o)} onChange={() => ubah(o)} /> {o}
            </label>
          ))}
        </div>
        {terpilih.length > 0 && (
          <button className="link" onClick={() => onUbah([])}>
            Hapus pilihan
          </button>
        )}
      </div>
    </details>
  );
}
