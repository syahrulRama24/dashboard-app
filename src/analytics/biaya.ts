import { BULAN, type Unit } from '../model/types';
import type { BarisRingkas } from './agregasi';

const jumlah = (xs: (number | null)[]) => xs.reduce<number>((s, x) => s + (x ?? 0), 0);

export function kpiBiaya(units: Unit[]) {
  const rata = (j: 'MCS' | 'PJR') => {
    const ada = units.filter((u) => u.jenis === j && u.hargaSatuan !== null);
    return ada.length ? jumlah(ada.map((u) => u.hargaSatuan)) / ada.length : null;
  };
  return {
    biayaBulanan: jumlah(units.map((u) => (u.hargaSatuan ?? 0) * u.volume)),
    tanpaHarga: units.filter((u) => u.hargaSatuan === null).length,
    rataMcs: rata('MCS'),
    rataPjr: rata('PJR'),
    nilaiKontrakTahun: jumlah(units.flatMap((u) => u.progres.map((p) => p.nilaiKontrak))),
    tagihanTahun: jumlah(units.flatMap((u) => u.progres.map((p) => p.tagihan))),
  };
}

/** Biaya sewa per bulan (harga satuan x volume) per kelompok, dipisah MCS/PJR. */
export function biayaPer(units: Unit[], kunci: (u: Unit) => string): BarisRingkas[] {
  const peta = new Map<string, BarisRingkas>();
  for (const u of units) {
    const k = kunci(u);
    const b = peta.get(k) ?? { kunci: k, MCS: 0, PJR: 0, total: 0 };
    const v = (u.hargaSatuan ?? 0) * u.volume;
    b[u.jenis] += v;
    b.total += v;
    peta.set(k, b);
  }
  return [...peta.values()];
}

/** Nilai kontrak atau tagihan per bulan Jan–Des, dipisah MCS/PJR (urutan bulan tetap). */
export function perBulan(units: Unit[], kolom: 'nilaiKontrak' | 'tagihan'): BarisRingkas[] {
  return BULAN.map((bulan, i) => {
    const b: BarisRingkas = { kunci: bulan, MCS: 0, PJR: 0, total: 0 };
    for (const u of units) {
      const v = u.progres[i]?.[kolom] ?? 0;
      b[u.jenis] += v;
      b.total += v;
    }
    return b;
  });
}

/** Jumlah unit per rentang harga satuan Rp 1 jt (mis. "10–11 jt"). */
export function sebaranHarga(units: Unit[]): BarisRingkas[] {
  const peta = new Map<number, BarisRingkas>();
  for (const u of units) {
    if (u.hargaSatuan === null) continue;
    const jt = Math.floor(u.hargaSatuan / 1_000_000);
    const b = peta.get(jt) ?? { kunci: `${jt}–${jt + 1} jt`, MCS: 0, PJR: 0, total: 0 };
    b[u.jenis] += u.volume;
    b.total += u.volume;
    peta.set(jt, b);
  }
  return [...peta.entries()].sort((a, b) => a[0] - b[0]).map(([, b]) => b);
}

export const unitDenganHps = (units: Unit[]) => units.filter((u) => u.hps !== null);
