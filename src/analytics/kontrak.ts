import type { Unit } from '../model/types';
import type { BarisRingkas } from './agregasi';

export type StatusKontrak = 'Sudah berakhir' | '≤ 3 bulan' | '≤ 6 bulan' | '≤ 12 bulan' | '> 12 bulan' | 'Tanpa tanggal';
export const URUTAN_STATUS: StatusKontrak[] = ['Sudah berakhir', '≤ 3 bulan', '≤ 6 bulan', '≤ 12 bulan', '> 12 bulan', 'Tanpa tanggal'];

/** Status berdasar Sisa Bulan (rumus Excel). Sisa 0 = berakhir kurang dari 30 hari lagi. */
export function statusKontrak(sisa: number | null): StatusKontrak {
  if (sisa === null) return 'Tanpa tanggal';
  if (sisa < 0) return 'Sudah berakhir';
  if (sisa <= 3) return '≤ 3 bulan';
  if (sisa <= 6) return '≤ 6 bulan';
  if (sisa <= 12) return '≤ 12 bulan';
  return '> 12 bulan';
}

export function kpiKontrak(units: Unit[]) {
  const hitung = (f: (s: number) => boolean) => units.filter((u) => u.sisaBulan !== null && f(u.sisaBulan)).reduce((t, u) => t + u.volume, 0);
  return {
    berakhir: hitung((s) => s < 0),
    dalam3: hitung((s) => s >= 0 && s <= 3),
    dalam6: hitung((s) => s >= 0 && s <= 6),
    dalam12: hitung((s) => s >= 0 && s <= 12),
  };
}

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const labelBulanTahun = (d: Date) => `${NAMA_BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

/** Jumlah unit per bulan akhir kontrak, urut kronologis. */
export function timelineAkhir(units: Unit[]): BarisRingkas[] {
  const peta = new Map<string, { urut: number; b: BarisRingkas }>();
  for (const u of units) {
    if (!u.akhirKontrak) continue;
    const d = u.akhirKontrak;
    const urut = d.getUTCFullYear() * 12 + d.getUTCMonth();
    const e = peta.get(String(urut)) ?? { urut, b: { kunci: labelBulanTahun(d), MCS: 0, PJR: 0, total: 0 } };
    e.b[u.jenis] += u.volume;
    e.b.total += u.volume;
    peta.set(String(urut), e);
  }
  return [...peta.values()].sort((a, b) => a.urut - b.urut).map((e) => e.b);
}

export interface BarisKontrak {
  nomorKontrak: string;
  penyedia: string;
  ruas: string[];
  mcs: number;
  pjr: number;
  akhir: Date | null;
  sisaBulan: number | null;
  status: StatusKontrak;
}

/** Satu baris per nomor kontrak + penyedia, urut dari yang paling dekat berakhir. */
export function daftarKontrak(units: Unit[]): BarisKontrak[] {
  const peta = new Map<string, BarisKontrak>();
  for (const u of units) {
    const k = `${u.nomorKontrak}|${u.penyedia}`;
    const b =
      peta.get(k) ??
      ({ nomorKontrak: u.nomorKontrak || '(tanpa nomor)', penyedia: u.penyedia, ruas: [], mcs: 0, pjr: 0, akhir: null, sisaBulan: null, status: 'Tanpa tanggal' } as BarisKontrak);
    if (!b.ruas.includes(u.ruas)) b.ruas.push(u.ruas);
    if (u.jenis === 'MCS') b.mcs += u.volume;
    else b.pjr += u.volume;
    if (u.akhirKontrak && (!b.akhir || u.akhirKontrak < b.akhir)) b.akhir = u.akhirKontrak;
    if (u.sisaBulan !== null && (b.sisaBulan === null || u.sisaBulan < b.sisaBulan)) b.sisaBulan = u.sisaBulan;
    peta.set(k, b);
  }
  const hasil = [...peta.values()];
  for (const b of hasil) b.status = statusKontrak(b.sisaBulan);
  return hasil.sort((a, b) => (a.sisaBulan ?? 1e9) - (b.sisaBulan ?? 1e9) || a.nomorKontrak.localeCompare(b.nomorKontrak));
}

const indeksBulan = (d: Date) => d.getUTCFullYear() * 12 + d.getUTCMonth();
const labelIndeks = (i: number) => `${NAMA_BULAN[i % 12]} ${Math.floor(i / 12)}`;

/** Seperti timelineAkhir, tetapi bulan tanpa kontrak berakhir ikut diisi 0 (untuk grafik garis). */
export function timelineAkhirKontinu(units: Unit[]): BarisRingkas[] {
  const ada = units.filter((u) => u.akhirKontrak);
  if (ada.length === 0) return [];
  const idx = ada.map((u) => indeksBulan(u.akhirKontrak!));
  const awal = Math.min(...idx);
  const akhir = Math.max(...idx);
  const hasil: BarisRingkas[] = [];
  for (let i = awal; i <= akhir; i++) hasil.push({ kunci: labelIndeks(i), MCS: 0, PJR: 0, total: 0 });
  for (const u of ada) {
    const b = hasil[indeksBulan(u.akhirKontrak!) - awal];
    b[u.jenis] += u.volume;
    b.total += u.volume;
  }
  return hasil;
}

/** Jumlah unit per ruas × kuartal akhir kontrak (mis. "K1 2026"), untuk heatmap. */
export function ruasPerKuartalAkhir(units: Unit[]) {
  const ada = units.filter((u) => u.akhirKontrak);
  const kIdx = (d: Date) => d.getUTCFullYear() * 4 + Math.floor(d.getUTCMonth() / 3);
  if (ada.length === 0) return { kolom: [] as string[], ruas: [] as string[], nilai: [] as [number, number, number][] };
  const ks = ada.map((u) => kIdx(u.akhirKontrak!));
  const awal = Math.min(...ks);
  const akhir = Math.max(...ks);
  const kolom: string[] = [];
  for (let k = awal; k <= akhir; k++) kolom.push(`K${(k % 4) + 1} ${Math.floor(k / 4)}`);
  const peta = new Map<string, number[]>();
  for (const u of ada) {
    const arr = peta.get(u.ruas) ?? new Array(kolom.length).fill(0);
    arr[kIdx(u.akhirKontrak!) - awal] += u.volume;
    peta.set(u.ruas, arr);
  }
  // Ruas yang kontraknya paling cepat berakhir di atas.
  const ruas = [...peta.keys()].sort((a, b) => {
    const pa = peta.get(a)!.findIndex((n) => n > 0);
    const pb = peta.get(b)!.findIndex((n) => n > 0);
    return pa - pb || a.localeCompare(b, 'id');
  });
  const nilai: [number, number, number][] = [];
  ruas.forEach((r, y) => peta.get(r)!.forEach((n, x) => nilai.push([x, y, n])));
  return { kolom, ruas, nilai };
}

/** Label bulan "hari ini" dalam format timeline (mis. "Des 2026"). */
export const labelBulanIni = (hariIni = new Date()) => `${NAMA_BULAN[hariIni.getMonth()]} ${hariIni.getFullYear()}`;
