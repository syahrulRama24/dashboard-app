import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { keCsv } from '../analytics/agregasi';
import { statusKontrak } from '../analytics/kontrak';
import { bulanBawaan, statusPengadaan } from '../analytics/pengadaan';
import FilterBar from '../components/FilterBar';
import Grafik from '../components/Grafik';
import Kartu from '../components/Kartu';
import PilihBulan from '../components/PilihBulan';
import { opsiGaugeSisa, opsiTanggaStatus } from '../components/opsiGrafik';
import { STATUS_PENGADAAN } from '../analytics/pengadaan';
import StatusBadge from '../components/StatusBadge';
import { unduhCsv } from '../components/TabelRingkas';
import { WARNA_PENGADAAN, fmtRupiah } from '../components/warna';
import { BULAN, type Unit } from '../model/types';
import { useData } from '../store/DataContext';

const fmtTgl = (d: Date | null) => (d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–');
const ch = createColumnHelper<Unit>();

function PillPengadaan({ s }: { s: ReturnType<typeof statusPengadaan> }) {
  if (s === 'Tidak aktif') return <span className="muted">Tidak aktif</span>;
  return (
    <span className="status-badge">
      <span className="status-kotak" style={{ background: WARNA_PENGADAAN[s] }} aria-hidden />
      {s}
    </span>
  );
}

function PanelDetail({ u, onTutup }: { u: Unit; onTutup: () => void }) {
  const baris: [string, string][] = [
    ['Ruas', u.ruas],
    ['Jenis', u.jenis],
    ['Penyedia jasa', u.penyedia === u.penyediaAsli ? u.penyedia : `${u.penyedia} (tertulis: ${u.penyediaAsli})`],
    ['Jenis kontrak', u.jenisKontrak || '–'],
    ['Nomor kontrak', u.nomorKontrak || '–'],
    ['Awal kontrak', fmtTgl(u.awalKontrak)],
    ['Akhir kontrak', fmtTgl(u.akhirKontrak)],
    ['Sisa bulan', u.sisaBulan === null ? '–' : String(u.sisaBulan)],
    ['Tipe kendaraan', u.tipeKendaraan || '–'],
    ['Tahun kendaraan', u.tahunKendaraan === null ? '–' : String(u.tahunKendaraan)],
    ['No Pol', u.noPol ?? '–'],
    ['No Lambung', u.noLambung ?? '–'],
    ['Harga satuan', u.hargaSatuan === null ? '–' : fmtRupiah(u.hargaSatuan)],
    ['HPS', u.hps === null ? '–' : fmtRupiah(u.hps)],
    ['Keterangan', u.keterangan ?? '–'],
    ['Status', u.status ?? '–'],
    ['Baris di Excel', `DB Pivot baris ${u.barisExcel}`],
  ];
  const level = u.progres.map((p) => {
    const s = statusPengadaan(p);
    return s === 'Tidak aktif' ? null : STATUS_PENGADAAN.indexOf(s);
  });
  return (
    <div className="panel-latar" onClick={onTutup}>
      <aside className="panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Detail unit">
        <div className="panel-atas">
          <h3>{u.noPol ?? u.noLambung ?? `Unit baris ${u.barisExcel}`}</h3>
          <button onClick={onTutup}>Tutup</button>
        </div>
        <div className="panel-isi">
        <div className="panel-grafik">
          <div className="kotak">
            <div className="kotak-judul">Sisa bulan kontrak</div>
            {u.sisaBulan === null ? <p className="muted">Tanpa tanggal akhir.</p> : <Grafik opsi={opsiGaugeSisa(u.sisaBulan)} tinggi={150} label={`Gauge sisa ${u.sisaBulan} bulan`} />}
          </div>
          <div className="kotak">
            <div className="kotak-judul">Status pengadaan Jan–Des 2026</div>
            <Grafik opsi={opsiTanggaStatus([...BULAN], level, [...STATUS_PENGADAAN])} tinggi={150} label="Garis status pengadaan 12 bulan" />
          </div>
        </div>
        <dl className="detail-dl">
          {baris.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <h4>Riwayat 2026</h4>
        <div className="tabel-wrap">
          <table className="tabel kecil-tabel">
            <thead>
              <tr><th>Bulan</th><th>Status</th><th className="num">Nilai kontrak</th><th>PR</th><th>PO</th><th>GR</th><th className="num">Tagihan</th></tr>
            </thead>
            <tbody>
              {u.progres.map((p) => (
                <tr key={p.bulan}>
                  <td>{p.bulan}</td>
                  <td><PillPengadaan s={statusPengadaan(p)} /></td>
                  <td className="num">{p.nilaiKontrak === null ? '–' : fmtRupiah(p.nilaiKontrak)}</td>
                  <td>{p.pr ?? '–'}</td><td>{p.po ?? '–'}</td><td>{p.gr ?? '–'}</td>
                  <td className="num">{p.tagihan === null ? '–' : fmtRupiah(p.tagihan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      </aside>
    </div>
  );
}

export default function DetailUnit() {
  const { data, units, cari, setCari } = useData();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [bulan, setBulan] = useState<number | null>(null);
  const [terpilih, setTerpilih] = useState<Unit | null>(null);
  const b = bulan ?? bulanBawaan(data?.units ?? []);

  const kolom = useMemo(
    () => [
      ch.accessor('ruas', { header: 'Ruas' }),
      ch.accessor('jenis', { header: 'Jenis' }),
      ch.accessor('penyedia', { header: 'Penyedia' }),
      ch.accessor((u) => u.noPol ?? '', { id: 'noPol', header: 'No Pol' }),
      ch.accessor((u) => u.noLambung ?? '', { id: 'noLambung', header: 'No Lambung' }),
      ch.accessor('tipeKendaraan', { header: 'Tipe' }),
      ch.accessor((u) => u.tahunKendaraan ?? 0, { id: 'tahun', header: 'Tahun', cell: (c) => c.getValue() || '–' }),
      ch.accessor((u) => u.hargaSatuan ?? 0, { id: 'harga', header: 'Harga satuan', cell: (c) => (c.row.original.hargaSatuan === null ? '–' : fmtRupiah(c.getValue())), meta: { num: true } }),
      ch.accessor((u) => u.akhirKontrak?.getTime() ?? 0, { id: 'akhir', header: 'Akhir kontrak', cell: (c) => fmtTgl(c.row.original.akhirKontrak) }),
      ch.accessor((u) => u.sisaBulan ?? -999, { id: 'sisa', header: 'Sisa bulan', cell: (c) => <StatusBadge status={statusKontrak(c.row.original.sisaBulan)} />, }),
      ch.accessor((u) => statusPengadaan(u.progres[b]), { id: 'pengadaan', header: `Pengadaan ${BULAN[b]}`, cell: (c) => <PillPengadaan s={c.getValue()} /> }),
      ch.accessor('nomorKontrak', { header: 'Nomor kontrak' }),
    ],
    [b],
  );

  const tabel = useReactTable({
    data: units,
    columns: kolom,
    state: { globalFilter: cari, sorting },
    onGlobalFilterChange: setCari,
    onSortingChange: setSorting,
    globalFilterFn: (row, _id, nilai: string) => {
      const u = row.original;
      const teks = [u.ruas, u.penyedia, u.noPol, u.noLambung, u.nomorKontrak, u.tipeKendaraan].join(' ').toLowerCase();
      return nilai.toLowerCase().split(/\s+/).every((k) => teks.includes(k));
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
  });

  if (!data) return null;
  const hasil = tabel.getFilteredRowModel().rows.length;
  const hal = tabel.getState().pagination;

  const ekspor = () =>
    unduhCsv(
      'detail-unit.csv',
      keCsv(
        ['Ruas', 'Jenis', 'Penyedia', 'No Pol', 'No Lambung', 'Tipe', 'Tahun', 'Harga satuan', 'Awal kontrak', 'Akhir kontrak', 'Sisa bulan', `Pengadaan ${BULAN[b]}`, 'Nomor kontrak', 'Baris Excel'],
        tabel.getSortedRowModel().rows.map(({ original: u }) => [
          u.ruas, u.jenis, u.penyedia, u.noPol ?? '', u.noLambung ?? '', u.tipeKendaraan, u.tahunKendaraan ?? '', u.hargaSatuan ?? '',
          u.awalKontrak?.toISOString().slice(0, 10) ?? '', u.akhirKontrak?.toISOString().slice(0, 10) ?? '', u.sisaBulan ?? '',
          statusPengadaan(u.progres[b]), u.nomorKontrak, u.barisExcel,
        ]),
      ),
    );

  return (
    <div className="halaman">
      <FilterBar />
      <Kartu judul="Daftar unit" aksi={<button onClick={ekspor}>Ekspor CSV</button>}>
        <div className="kartu-head">
          <div className="aksi kiri">
            <input className="cari" type="search" placeholder="Cari no pol, no lambung, ruas, nomor kontrak…" value={cari} onChange={(e) => setCari(e.target.value)} />
            <PilihBulan bulan={b} onUbah={setBulan} />
          </div>
        </div>
        <p className="muted kecil">{hasil} unit. Klik baris untuk melihat detail dan riwayat 12 bulan.</p>
        <div className="tabel-wrap">
          <table className="tabel tanpa-wrap">
            <thead>
              {tabel.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((h) => (
                    <th key={h.id} onClick={h.column.getToggleSortingHandler()} aria-sort={h.column.getIsSorted() === 'asc' ? 'ascending' : h.column.getIsSorted() === 'desc' ? 'descending' : 'none'}>
                      {flexRender(h.column.columnDef.header, h.getContext())} {{ asc: '▲', desc: '▼' }[h.column.getIsSorted() as string] ?? ''}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {tabel.getRowModel().rows.map((r) => (
                <tr key={r.id} className="baris-klik" onClick={() => setTerpilih(r.original)}>
                  {r.getVisibleCells().map((c) => (
                    <td key={c.id} className={c.column.id === 'harga' ? 'num' : ''}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="paginasi">
          <button disabled={!tabel.getCanPreviousPage()} onClick={() => tabel.previousPage()}>‹ Sebelumnya</button>
          <span>Halaman {hal.pageIndex + 1} dari {Math.max(1, tabel.getPageCount())}</span>
          <button disabled={!tabel.getCanNextPage()} onClick={() => tabel.nextPage()}>Berikutnya ›</button>
          <select value={hal.pageSize} onChange={(e) => tabel.setPageSize(Number(e.target.value))}>
            {[25, 50, 100, 500].map((n) => <option key={n} value={n}>{n} per halaman</option>)}
          </select>
        </div>
      </Kartu>
      {terpilih && <PanelDetail u={terpilih} onTutup={() => setTerpilih(null)} />}
    </div>
  );
}
