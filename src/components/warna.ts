// Warna seri (palet tervalidasi, slot 1 & 2): MCS biru, PJR oranye. Dipakai di seluruh dashboard.
export const WARNA = { MCS: '#257de0', PJR: '#f47230' } as const;
export const TEKS = { utama: '#1f2937', kedua: '#6b7280', grid: '#e5e7eb' } as const;
export const fmtAngka = (n: number) => n.toLocaleString('id-ID');

export const fmtRupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
/** Rp 2,54 M / Rp 682 jt / Rp 950 rb */
export function fmtRupiahRingkas(n: number) {
  const a = Math.abs(n);
  if (a >= 1e9) return `Rp ${(n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
  if (a >= 1e6) return `Rp ${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (a >= 1e3) return `Rp ${(n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`;
  return fmtRupiah(n);
}
/** Warna status (palet status, selalu disertai ikon + teks). */
export const STATUS = { kritis: '#dc3c3d', peringatan: '#fbb315', netral: '#9ca3af', baik: '#0aac23' } as const;

/** Status pengadaan berurutan: abu-abu = belum mulai, biru terang → gelap = makin jauh prosesnya. */
export const WARNA_PENGADAAN = {
  'Belum PR': '#d1d5db',
  PR: '#b6d5f8',
  PO: '#6aabf1',
  GR: '#2370cd',
  Tertagih: '#0e3d7e',
} as const;
