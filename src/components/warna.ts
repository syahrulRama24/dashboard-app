/** Palet tema (navy + oranye peach + pink salmon + ungu plum). */
export const TEMA = {
  navy: '#1F3460',
  navyTua: '#172848',
  oranye: '#F4975F',
  pink: '#E8607A',
  plum: '#6E3D6F',
  peach: '#F8C9AE',
  biruAbu: '#5B7DB1',
} as const;
// Warna seri: MCS navy, PJR oranye peach. Dipakai di seluruh dashboard.
export const WARNA = { MCS: TEMA.navy, PJR: TEMA.oranye } as const;
/** Warna kategori (penyedia dll.), urut agar kategori bersebelahan tetap kontras. */
export const KATEGORI = [TEMA.navy, TEMA.oranye, TEMA.pink, TEMA.plum, TEMA.biruAbu, '#F2B84B', '#B3477A', '#9AA5BD', '#3E8E8A', '#C9A27E'] as const;
export const TEKS = { utama: '#1F2A44', kedua: '#6B7280', grid: '#E8EAF0' } as const;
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

/** Status pengadaan berurutan: abu-abu = belum mulai, peach terang → navy gelap = makin jauh prosesnya. */
export const WARNA_PENGADAAN = {
  'Belum PR': '#D5D8E0',
  PR: '#F8C9AE',
  PO: '#F4975F',
  GR: '#6E3D6F',
  Tertagih: '#1F3460',
} as const;
