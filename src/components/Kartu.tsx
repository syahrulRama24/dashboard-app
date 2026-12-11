import type { ReactNode } from 'react';

/** Kartu putih dengan header strip navy. */
export default function Kartu({ judul, aksi, catatan, children, className }: { judul: ReactNode; aksi?: ReactNode; catatan?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`kartu ${className ?? ''}`}>
      <div className="kartu-judul">
        <h3>{judul}</h3>
        {aksi && <div className="aksi">{aksi}</div>}
      </div>
      <div className="kartu-badan">
        {catatan && <p className="muted kecil">{catatan}</p>}
        {children}
      </div>
    </section>
  );
}
