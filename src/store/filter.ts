import type { JenisKendaraan, Unit } from '../model/types';

export interface Filter {
  jenis: JenisKendaraan | 'Semua';
  ruas: string[];
  penyedia: string[];
  tahun: string[]; // "2024", ..., atau TAHUN_KOSONG
}

export const TAHUN_KOSONG = 'Tidak diisi';
export const FILTER_KOSONG: Filter = { jenis: 'Semua', ruas: [], penyedia: [], tahun: [] };

export const labelTahun = (u: Unit) => (u.tahunKendaraan === null ? TAHUN_KOSONG : String(u.tahunKendaraan));

export function terapkanFilter(units: Unit[], f: Filter): Unit[] {
  return units.filter(
    (u) =>
      (f.jenis === 'Semua' || u.jenis === f.jenis) &&
      (f.ruas.length === 0 || f.ruas.includes(u.ruas)) &&
      (f.penyedia.length === 0 || f.penyedia.includes(u.penyedia)) &&
      (f.tahun.length === 0 || f.tahun.includes(labelTahun(u))),
  );
}

export const filterAktif = (f: Filter) => f.jenis !== 'Semua' || f.ruas.length + f.penyedia.length + f.tahun.length > 0;

/** Pilihan unik untuk setiap filter, diambil dari seluruh data (bukan data terfilter). */
export function opsiFilter(units: Unit[]) {
  const unik = (xs: string[]) => [...new Set(xs)];
  return {
    ruas: unik(units.map((u) => u.ruas)).sort((a, b) => a.localeCompare(b, 'id')),
    penyedia: unik(units.map((u) => u.penyedia)).sort((a, b) => a.localeCompare(b, 'id')),
    tahun: unik(units.map(labelTahun)).sort((a, b) => (a === TAHUN_KOSONG ? 1 : b === TAHUN_KOSONG ? -1 : a.localeCompare(b))),
  };
}
