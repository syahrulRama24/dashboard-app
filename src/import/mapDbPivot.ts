// Mengubah isi mentah sheet "DB Pivot" menjadi daftar Unit + laporan kualitas data.
import { BULAN, VERSI_SKEMA, type DataDashboard, type LaporanKualitas, type ProgresBulanan, type Unit } from '../model/types';
import {
  angka,
  jenisKendaraan,
  kunciPenyedia,
  nomorDokumen,
  parseRupiah,
  parseSisaBulan,
  sisaBulanRumusExcel,
  tanggal,
  teks,
} from './cleaners';

type Cell = string | number | boolean | Date | null;
export type SheetRows = Cell[][];

/** Header kolom ada di baris Excel ke-8 (indeks 7). */
export const BARIS_HEADER = 8;

export class FormatTidakDikenali extends Error {}

const norm = (v: Cell) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().toUpperCase() : '');

/** Kolom inti: nama → pencocok header. Dicari sebelum blok bulanan pertama. */
const KOLOM_INTI = {
  ruas: (h: string) => h === 'NAMA RUAS',
  jenis: (h: string) => h === 'JENIS KENDARAAN OPERASIONAL',
  volume: (h: string) => h === 'VOLUME KR',
  jenisKontrak: (h: string) => h === 'JENIS KONTRAK' || h === 'JUNIS KONTRAK',
  nomorKontrak: (h: string) => h === 'NOMOR KONTRAK',
  satuan: (h: string) => h === 'SATUAN',
  awal: (h: string) => h.startsWith('AWAL PELAKSANAAN'),
  akhir: (h: string) => h.startsWith('AKHIR PELAKSANAAN'),
  sisaBulan: (h: string) => h.startsWith('SISA BULAN'),
  penyedia: (h: string) => h === 'PENYEDIA JASA',
  tipe: (h: string) => h.startsWith('TYPE KENDARAAN') || h.startsWith('TIPE KENDARAAN'),
  tahun: (h: string) => h === 'TAHUN KENDARAAN',
  harga: (h: string) => h.startsWith('HARGA SATUAN'),
  noPol: (h: string) => h === 'NO POL',
  noLambung: (h: string) => h === 'NO LAMBUNG',
  hps: (h: string) => h === 'HPS',
  persenHps: (h: string) => h.startsWith('PERSENTASE HPS'),
} as const;
type NamaKolom = keyof typeof KOLOM_INTI;
const KOLOM_WAJIB: NamaKolom[] = ['ruas', 'jenis', 'volume', 'nomorKontrak', 'akhir', 'penyedia', 'harga', 'noPol'];

interface BlokBulan {
  bulan: (typeof BULAN)[number];
  nomorKontrak: number;
  nilaiKontrak?: number;
  pr?: number;
  po?: number;
  gr?: number;
  tagihan?: number;
}

function petakanHeader(header: Cell[]) {
  const h = header.map(norm);
  const posisiNomorKontrak = h.flatMap((x, i) => (x === 'NOMOR KONTRAK' ? [i] : []));
  if (posisiNomorKontrak.length < 2) throw new FormatTidakDikenali('Blok bulanan (NOMOR KONTRAK per bulan) tidak ditemukan di baris 8.');
  const awalBulan = posisiNomorKontrak.slice(1);
  if (awalBulan.length !== 12) {
    throw new FormatTidakDikenali(`Diharapkan 12 blok bulan (Jan–Des), ditemukan ${awalBulan.length}.`);
  }

  const inti = {} as Record<NamaKolom, number>;
  for (const nama of Object.keys(KOLOM_INTI) as NamaKolom[]) {
    const i = h.slice(0, awalBulan[0]).findIndex(KOLOM_INTI[nama]);
    if (i >= 0) inti[nama] = i;
  }
  const hilang = KOLOM_WAJIB.filter((k) => inti[k] === undefined);
  if (hilang.length) throw new FormatTidakDikenali(`Kolom wajib tidak ditemukan di baris 8: ${hilang.join(', ')}.`);

  const blok: BlokBulan[] = awalBulan.map((mulai, idx) => {
    const selesai = awalBulan[idx + 1] ?? h.findIndex((x, i) => i > mulai && x.startsWith('BEBAN'));
    const b: BlokBulan = { bulan: BULAN[idx], nomorKontrak: mulai };
    for (let i = mulai + 1; i < (selesai > 0 ? selesai : mulai + 8); i++) {
      if (h[i] === 'NILAI KONTRAK') b.nilaiKontrak = i;
      else if (h[i] === 'PR') b.pr = i;
      else if (h[i] === 'PO') b.po = i;
      else if (h[i] === 'GR') b.gr = i;
      else if (h[i] === 'TAGIHAN') b.tagihan = i;
    }
    return b;
  });

  const cari = (awal: (x: string) => boolean) => h.findIndex((x, i) => i > awalBulan[11] && awal(x));
  const ekor = {
    beban: cari((x) => x.startsWith('BEBAN')),
    keterangan: cari((x) => x === 'KETERANGAN'),
    status: cari((x) => x === 'STATUS'),
  };
  return { inti, blok, ekor };
}

export function mapDbPivot(rows: SheetRows, namaFile: string, hariIni = new Date()): DataDashboard {
  const header = rows[BARIS_HEADER - 1];
  if (!header) throw new FormatTidakDikenali('Sheet "DB Pivot" kosong atau baris header (baris 8) tidak ada.');
  const { inti, blok, ekor } = petakanHeader(header);
  const sel = (r: Cell[], i: number | undefined): Cell => (i === undefined || i < 0 ? null : (r[i] ?? null));

  const kualitas: LaporanKualitas = {
    barisDibaca: 0,
    barisDilewati: [],
    penyediaDigabung: [],
    noPolDuplikat: [],
    nilaiGagalDibaca: [],
    unitTanpaPenyedia: [],
    sisaBulanBerbeda: [],
    tagihanJanggal: [],
  };
  const units: Unit[] = [];

  for (let idx = BARIS_HEADER; idx < rows.length; idx++) {
    const r = rows[idx] ?? [];
    const baris = idx + 1;
    const isiAda = r.some((c) => c !== null && c !== '');
    if (!isiAda) continue;

    const ruas = teks(sel(r, inti.ruas));
    const jenis = jenisKendaraan(sel(r, inti.jenis));
    const volume = angka(sel(r, inti.volume));
    if (!ruas || !jenis) {
      kualitas.barisDilewati.push({ baris, alasan: `Bukan baris unit (${teks(r.find((c) => c !== null) ?? null) ?? 'kosong'})` });
      continue;
    }
    if (volume === null || Number.isNaN(volume) || volume <= 0) {
      kualitas.barisDilewati.push({ baris, alasan: `Slot ${ruas} (${jenis}) belum berisi data unit` });
      continue;
    }

    const uang = (kolom: string, v: Cell) => {
      const n = parseRupiah(v);
      if (n !== null && Number.isNaN(n)) {
        kualitas.nilaiGagalDibaca.push({ baris, kolom, nilai: String(v) });
        return null;
      }
      return n;
    };

    const akhir = tanggal(sel(r, inti.akhir));
    const sisaExcel = parseSisaBulan(sel(r, inti.sisaBulan));
    const sisaHitung = akhir ? sisaBulanRumusExcel(hariIni, akhir) : null;
    if (sisaExcel !== null && sisaHitung !== null && sisaExcel !== sisaHitung) {
      kualitas.sisaBulanBerbeda.push({ baris, excel: sisaExcel, dihitung: sisaHitung });
    }

    // NO POL disimpan apa adanya (teks bebas, tanpa validasi format).
    const noPol = teks(sel(r, inti.noPol));

    const penyediaAsli = teks(sel(r, inti.penyedia)) ?? '';
    if (!penyediaAsli) kualitas.unitTanpaPenyedia.push(baris);

    const progres: ProgresBulanan[] = blok.map((b) => ({
      bulan: b.bulan,
      nomorKontrak: nomorDokumen(sel(r, b.nomorKontrak)),
      nilaiKontrak: uang(`Nilai Kontrak ${b.bulan}`, sel(r, b.nilaiKontrak)),
      pr: nomorDokumen(sel(r, b.pr)),
      po: nomorDokumen(sel(r, b.po)),
      gr: nomorDokumen(sel(r, b.gr)),
      tagihan: uang(`Tagihan ${b.bulan}`, sel(r, b.tagihan)),
    }));

    // Tagihan per unit per bulan wajarnya sekitar harga satuan. Nilai > 10x harga satuan
    // (atau > Rp 100 jt bila harga kosong) hampir pasti nomor dokumen yang salah kolom.
    const harga = uang('Harga Satuan Kontrak', sel(r, inti.harga));
    const batas = harga ? harga * 10 : 100_000_000;
    for (const p of progres) {
      if (p.tagihan !== null && p.tagihan > batas) {
        kualitas.tagihanJanggal.push({ baris, bulan: p.bulan, nilai: p.tagihan });
        p.tagihan = null;
      }
    }

    const tahun = angka(sel(r, inti.tahun));
    const persen = angka(sel(r, inti.persenHps));
    units.push({
      id: `R${baris}`,
      barisExcel: baris,
      ruas,
      jenis,
      volume,
      jenisKontrak: teks(sel(r, inti.jenisKontrak))?.toUpperCase() ?? '',
      nomorKontrak: nomorDokumen(sel(r, inti.nomorKontrak)) ?? '',
      awalKontrak: tanggal(sel(r, inti.awal)),
      akhirKontrak: akhir,
      sisaBulan: sisaHitung ?? sisaExcel,
      sisaBulanExcel: sisaExcel,
      penyedia: penyediaAsli,
      penyediaAsli,
      tipeKendaraan: teks(sel(r, inti.tipe)) ?? '',
      tahunKendaraan: tahun !== null && !Number.isNaN(tahun) ? tahun : null,
      hargaSatuan: harga,
      noPol,
      noLambung: nomorDokumen(sel(r, inti.noLambung)),
      hps: uang('HPS', sel(r, inti.hps)),
      persenHps: persen !== null && !Number.isNaN(persen) ? persen : null,
      progres,
      bebanPerRuas: uang('Beban per Ruas', sel(r, ekor.beban)),
      keterangan: teks(sel(r, ekor.keterangan)),
      status: teks(sel(r, ekor.status)),
    });
  }

  // Normalisasi nama penyedia: ejaan yang paling sering dipakai menjadi nama baku.
  const kelompok = new Map<string, Map<string, number>>();
  for (const u of units) {
    if (!u.penyediaAsli) continue;
    const k = kunciPenyedia(u.penyediaAsli);
    const m = kelompok.get(k) ?? new Map<string, number>();
    m.set(u.penyediaAsli, (m.get(u.penyediaAsli) ?? 0) + 1);
    kelompok.set(k, m);
  }
  const baku = new Map<string, string>();
  for (const m of kelompok.values()) {
    const [utama] = [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    for (const ejaan of m.keys()) {
      baku.set(ejaan, utama);
      if (ejaan !== utama) kualitas.penyediaDigabung.push({ asli: ejaan, menjadi: utama, jumlah: m.get(ejaan)! });
    }
  }
  for (const u of units) u.penyedia = u.penyediaAsli ? baku.get(u.penyediaAsli)! : '(Belum diisi)';

  // No pol duplikat.
  const hitung = new Map<string, number>();
  for (const u of units) if (u.noPol) hitung.set(u.noPol, (hitung.get(u.noPol) ?? 0) + 1);
  kualitas.noPolDuplikat = [...hitung].filter(([, n]) => n > 1).map(([p]) => p).sort();

  kualitas.barisDibaca = units.length;
  return { versiSkema: VERSI_SKEMA, namaFile, diimporPada: hariIni, units, kualitas };
}
