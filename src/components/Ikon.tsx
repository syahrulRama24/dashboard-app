import type { ReactNode } from 'react';

/** Ikon garis sederhana (24×24, stroke currentColor). */
const JALUR: Record<string, ReactNode> = {
  ringkasan: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  biaya: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6 9.5v5M18 9.5v5" />
    </>
  ),
  kontrak: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h3M8 16.5h6" />
    </>
  ),
  pengadaan: (
    <>
      <path d="M4 5h16l-6 7.5V19l-4 1.5v-8L4 5z" />
    </>
  ),
  unit: (
    <>
      <path d="M3 16V9.5L5.5 6h9l3 3.5H21V16" />
      <path d="M3 16h18" />
      <circle cx="7.5" cy="16.5" r="2" />
      <circle cx="16.5" cy="16.5" r="2" />
    </>
  ),
  cari: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  impor: (
    <>
      <path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5" />
      <path d="M4 15.5V20h16v-4.5" />
    </>
  ),
  lonceng: (
    <>
      <path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 1.5h-15L6 16.5z" />
      <path d="M10 20.5a2 2 0 004 0" />
    </>
  ),
  hapus: (
    <>
      <path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5" />
      <path d="M10 10.5v6M14 10.5v6" />
    </>
  ),
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
};

export type NamaIkon = keyof typeof JALUR;

export default function Ikon({ nama, ukuran = 18 }: { nama: NamaIkon; ukuran?: number }) {
  return (
    <svg width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {JALUR[nama]}
    </svg>
  );
}

/** Ilustrasi dua warna (navy + oranye) untuk kartu KPI, gaya datar seperti referensi. */
const ILUSTRASI: Record<string, ReactNode> = {
  armada: (
    <>
      <rect x="4" y="18" width="34" height="18" rx="3" fill="var(--oranye)" />
      <path d="M38 22h9l7 8v6H38z" fill="var(--navy)" />
      <rect x="41" y="24" width="7" height="5" rx="1" fill="#fff" />
      <circle cx="14" cy="38" r="5" fill="var(--navy)" />
      <circle cx="46" cy="38" r="5" fill="var(--navy)" />
      <circle cx="14" cy="38" r="2" fill="#fff" />
      <circle cx="46" cy="38" r="2" fill="#fff" />
    </>
  ),
  komposisi: (
    <>
      <circle cx="30" cy="27" r="17" fill="var(--oranye)" />
      <path d="M30 27V10a17 17 0 0114.7 25.5z" fill="var(--navy)" />
      <circle cx="30" cy="27" r="7" fill="#fff" />
    </>
  ),
  jalan: (
    <>
      <path d="M22 8h16l12 38H10z" fill="var(--navy)" />
      <path d="M30 12v6M30 24v6M30 36v6" stroke="var(--oranye)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  gedung: (
    <>
      <rect x="10" y="14" width="22" height="32" rx="2" fill="var(--navy)" />
      <rect x="32" y="24" width="18" height="22" rx="2" fill="var(--oranye)" />
      <path d="M15 20h4M23 20h4M15 27h4M23 27h4M15 34h4M23 34h4" stroke="#fff" strokeWidth="2.5" />
    </>
  ),
  uang: (
    <>
      <rect x="6" y="14" width="42" height="26" rx="3" fill="var(--navy)" />
      <rect x="12" y="20" width="42" height="26" rx="3" fill="var(--oranye)" />
      <circle cx="33" cy="33" r="6" fill="#fff" />
    </>
  ),
  tagihan: (
    <>
      <path d="M14 6h28v42l-5-3-4 3-5-3-5 3-4-3-5 3z" fill="var(--navy)" />
      <path d="M20 16h16M20 23h16M20 30h10" stroke="var(--oranye)" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  kalender: (
    <>
      <rect x="8" y="12" width="44" height="36" rx="4" fill="var(--navy)" />
      <rect x="8" y="12" width="44" height="10" rx="4" fill="var(--oranye)" />
      <rect x="15" y="28" width="7" height="6" rx="1" fill="#fff" />
      <rect x="26" y="28" width="7" height="6" rx="1" fill="#fff" />
      <rect x="37" y="28" width="7" height="6" rx="1" fill="var(--oranye)" />
      <rect x="15" y="38" width="7" height="6" rx="1" fill="#fff" />
    </>
  ),
  peringatan: (
    <>
      <path d="M30 8l24 40H6z" fill="var(--oranye)" />
      <rect x="28" y="22" width="4" height="14" rx="2" fill="var(--navy)" />
      <circle cx="30" cy="41" r="2.5" fill="var(--navy)" />
    </>
  ),
  dokumen: (
    <>
      <rect x="14" y="6" width="30" height="40" rx="3" fill="var(--navy)" />
      <path d="M20 16h18M20 23h18M20 30h12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="42" cy="40" r="10" fill="var(--oranye)" />
      <path d="M37.5 40l3 3 5.5-6" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
};

export type NamaIlustrasi = keyof typeof ILUSTRASI;

export function Ilustrasi({ nama }: { nama: NamaIlustrasi }) {
  return (
    <svg className="kpi-ilustrasi" width="56" height="52" viewBox="0 0 60 52" aria-hidden>
      {ILUSTRASI[nama]}
    </svg>
  );
}
