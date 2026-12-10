import { BULAN, type ProgresBulanan, type Unit } from '../model/types';

export const STATUS_PENGADAAN = ['Belum PR', 'PR', 'PO', 'GR', 'Tertagih'] as const;
export type StatusPengadaan = (typeof STATUS_PENGADAAN)[number] | 'Tidak aktif';

/**
 * Status satu unit pada satu bulan, dari kolom yang terisi:
 * Tagihan → Tertagih, GR → GR, PO → PO, PR → PR, selain itu Belum PR.
 * Bulan tanpa Nilai Kontrak = Tidak aktif (tidak dihitung).
 */
export function statusPengadaan(p: ProgresBulanan | undefined): StatusPengadaan {
  if (!p || p.nilaiKontrak === null) return 'Tidak aktif';
  if (p.tagihan !== null) return 'Tertagih';
  if (p.gr) return 'GR';
  if (p.po) return 'PO';
  if (p.pr) return 'PR';
  return 'Belum PR';
}

export type HitungStatus = Record<(typeof STATUS_PENGADAAN)[number], number> & { aktif: number };

const kosong = (): HitungStatus => ({ 'Belum PR': 0, PR: 0, PO: 0, GR: 0, Tertagih: 0, aktif: 0 });

export function hitungStatus(units: Unit[], bulan: number): HitungStatus {
  const h = kosong();
  for (const u of units) {
    const s = statusPengadaan(u.progres[bulan]);
    if (s === 'Tidak aktif') continue;
    h[s] += u.volume;
    h.aktif += u.volume;
  }
  return h;
}

/** Jumlah unit yang SUDAH melewati tiap tahap (kumulatif). */
export function funnel(h: HitungStatus) {
  const tertagih = h.Tertagih;
  const gr = tertagih + h.GR;
  const po = gr + h.PO;
  const pr = po + h.PR;
  return { aktif: h.aktif, pr, po, gr, tertagih };
}

export const persen = (n: number, dari: number) => (dari ? (n / dari) * 100 : 0);

export function statusPerBulan(units: Unit[]) {
  return BULAN.map((b, i) => ({ kunci: b, ...hitungStatus(units, i) }));
}

export function statusPerRuas(units: Unit[], bulan: number) {
  const peta = new Map<string, Unit[]>();
  for (const u of units) peta.set(u.ruas, [...(peta.get(u.ruas) ?? []), u]);
  return [...peta.entries()]
    .map(([ruas, us]) => {
      const h = hitungStatus(us, bulan);
      return { ruas, ...h, persenGr: persen(funnel(h).gr, h.aktif) };
    })
    .filter((r) => r.aktif > 0)
    .sort((a, b) => a.persenGr - b.persenGr || b.aktif - a.aktif || a.ruas.localeCompare(b.ruas));
}

/** Bulan bawaan: bulan terakhir s/d bulan berjalan yang punya PR/PO/GR terisi. */
export function bulanBawaan(units: Unit[], hariIni = new Date()): number {
  const batas = hariIni.getFullYear() > 2026 ? 11 : hariIni.getFullYear() < 2026 ? 0 : hariIni.getMonth();
  for (let i = batas; i >= 0; i--) {
    if (units.some((u) => u.progres[i]?.pr || u.progres[i]?.po || u.progres[i]?.gr)) return i;
  }
  return batas;
}

/** Unit yang belum sampai GR di bulan tsb (belum PR / PR tanpa PO / PO tanpa GR). */
export function unitTertahan(units: Unit[], bulan: number) {
  const urut: Record<string, number> = { 'Belum PR': 0, PR: 1, PO: 2 };
  return units
    .map((u) => ({ unit: u, status: statusPengadaan(u.progres[bulan]) }))
    .filter((x) => x.status in urut)
    .sort((a, b) => urut[a.status] - urut[b.status] || a.unit.ruas.localeCompare(b.unit.ruas));
}
