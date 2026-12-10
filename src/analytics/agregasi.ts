import type { Unit } from '../model/types';

export interface BarisRingkas {
  kunci: string;
  MCS: number;
  PJR: number;
  total: number;
}

/** Jumlah unit (SUM VOLUME KR) per kelompok, dipisah MCS/PJR. */
export function hitungPer(units: Unit[], kunci: (u: Unit) => string): BarisRingkas[] {
  const peta = new Map<string, BarisRingkas>();
  for (const u of units) {
    const k = kunci(u);
    const b = peta.get(k) ?? { kunci: k, MCS: 0, PJR: 0, total: 0 };
    b[u.jenis] += u.volume;
    b.total += u.volume;
    peta.set(k, b);
  }
  return [...peta.values()];
}

export const urutTerbanyak = (rows: BarisRingkas[]) =>
  [...rows].sort((a, b) => b.total - a.total || a.kunci.localeCompare(b.kunci, 'id'));

export function ringkasanKpi(units: Unit[]) {
  const total = units.reduce((s, u) => s + u.volume, 0);
  const mcs = units.filter((u) => u.jenis === 'MCS').reduce((s, u) => s + u.volume, 0);
  return {
    total,
    mcs,
    pjr: total - mcs,
    ruas: new Set(units.map((u) => u.ruas)).size,
    penyedia: new Set(units.map((u) => u.penyedia)).size,
  };
}

/** CSV dengan pemisah ";" (cocok untuk Excel berbahasa Indonesia) + BOM agar huruf terbaca benar. */
export function keCsv(header: string[], rows: (string | number)[][]): string {
  const sel = (v: string | number) => {
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [header, ...rows].map((r) => r.map(sel).join(';')).join('\r\n');
}
