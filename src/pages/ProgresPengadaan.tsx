import { useMemo, useState } from 'react';
import { keCsv } from '../analytics/agregasi';
import { STATUS_PENGADAAN, bulanBawaan, funnel, hitungStatus, persen, statusPerBulan, statusPerRuas, unitTertahan } from '../analytics/pengadaan';
import FilterBar from '../components/FilterBar';
import Grafik from '../components/Grafik';
import Kartu from '../components/Kartu';
import KpiCard from '../components/KpiCard';
import { opsiArea, opsiFunnel, opsiHeatmap } from '../components/opsiGrafik';
import PilihBulan from '../components/PilihBulan';
import { unduhCsv } from '../components/TabelRingkas';
import { TEMA, WARNA_PENGADAAN, fmtAngka } from '../components/warna';
import { BULAN } from '../model/types';
import { useData } from '../store/DataContext';

const pct = (n: number) => `${Math.round(n)}%`;

function Pill({ status }: { status: keyof typeof WARNA_PENGADAAN }) {
  return (
    <span className="status-badge">
      <span className="status-kotak" style={{ background: WARNA_PENGADAAN[status] }} aria-hidden />
      {status}
    </span>
  );
}

export default function ProgresPengadaan() {
  const { data, units } = useData();
  const [bulan, setBulan] = useState<number | null>(null);
  const b = bulan ?? bulanBawaan(data?.units ?? []);

  const h = useMemo(() => hitungStatus(units, b), [units, b]);
  const f = funnel(h);
  const perBulan = useMemo(() => statusPerBulan(units), [units]);
  const perRuas = useMemo(() => statusPerRuas(units, b), [units, b]);
  const tertahan = useMemo(() => unitTertahan(units, b), [units, b]);

  const areaBulan = useMemo(
    () =>
      opsiArea(
        [...BULAN],
        STATUS_PENGADAAN.map((st) => ({ nama: st, warna: WARNA_PENGADAAN[st], nilai: perBulan.map((r) => (r.aktif ? (r[st] / r.aktif) * 100 : null)) })),
        { bertumpuk: true, persen: true },
      ),
    [perBulan],
  );
  const opsiTahap = useMemo(
    () =>
      opsiFunnel(
        [
          { nama: 'Unit aktif', nilai: f.aktif, warna: '#9AA5BD' },
          { nama: 'Sudah PR', nilai: f.pr, warna: TEMA.peach },
          { nama: 'Sudah PO', nilai: f.po, warna: TEMA.oranye },
          { nama: 'Sudah GR', nilai: f.gr, warna: TEMA.plum },
          { nama: 'Sudah ditagih', nilai: f.tertagih, warna: TEMA.navy },
        ],
        f.aktif,
      ),
    [f.aktif, f.pr, f.po, f.gr, f.tertagih],
  );
  const heatRuas = useMemo(() => {
    const nilai: [number, number, number][] = [];
    perRuas.forEach((r, y) => STATUS_PENGADAAN.forEach((st, x) => nilai.push([x, y, Math.round((r[st] / r.aktif) * 100)])));
    return opsiHeatmap([...STATUS_PENGADAAN], perRuas.map((r) => r.ruas), nilai, { maks: 100, format: (n) => `${n}%`, judulNilai: '%' });
  }, [perRuas]);

  if (!data) return null;
  const namaBulan = `${BULAN[b]} 2026`;

  const eksporRuas = () =>
    unduhCsv(
      `progres-pengadaan-per-ruas-${BULAN[b]}.csv`,
      keCsv(['Ruas', 'Unit aktif', ...STATUS_PENGADAAN, '% sudah GR'], perRuas.map((r) => [r.ruas, r.aktif, ...STATUS_PENGADAAN.map((s) => r[s]), Math.round(r.persenGr)])),
    );
  const eksporTertahan = () =>
    unduhCsv(
      `unit-tertahan-${BULAN[b]}.csv`,
      keCsv(['Status', 'Ruas', 'Jenis', 'Penyedia', 'No Pol', 'PR', 'PO'], tertahan.map(({ unit: u, status }) => [status, u.ruas, u.jenis, u.penyedia, u.noPol ?? '', u.progres[b].pr ?? '', u.progres[b].po ?? ''])),
    );

  return (
    <div className="halaman">
      <div className="filterbar">
        <PilihBulan bulan={b} onUbah={setBulan} />
      </div>
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label={`Unit aktif ${namaBulan}`} nilai={fmtAngka(f.aktif)} catatan="punya Nilai Kontrak di bulan ini" ikon="armada" />
        <KpiCard label="Sudah PR" nilai={pct(persen(f.pr, f.aktif))} catatan={`${fmtAngka(f.pr)} unit`} ikon="dokumen" />
        <KpiCard label="Sudah PO" nilai={pct(persen(f.po, f.aktif))} catatan={`${fmtAngka(f.po)} unit`} ikon="dokumen" />
        <KpiCard label="Sudah GR" nilai={pct(persen(f.gr, f.aktif))} catatan={`${fmtAngka(f.gr)} unit`} ikon="armada" />
        <KpiCard label="Sudah ditagih" nilai={pct(persen(f.tertagih, f.aktif))} catatan={`${fmtAngka(f.tertagih)} unit`} ikon="tagihan" />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-2">
            <Kartu judul={`Tahap pengadaan, ${namaBulan}`} catatan={`Jumlah unit yang sudah melewati tiap tahap, dari ${fmtAngka(f.aktif)} unit aktif.`}>
              <Grafik opsi={opsiTahap} tinggi={290} label="Funnel tahap pengadaan" />
            </Kartu>
            <Kartu judul="Status pengadaan per bulan, 2026" catatan="Porsi unit aktif per status (100%). Klik titik untuk memilih bulan.">
              <Grafik opsi={areaBulan} tinggi={290} label="Area bertumpuk status pengadaan per bulan" onKlik={(p) => setBulan(p.dataIndex)} />
            </Kartu>
          </div>
          <Kartu judul={`Peta progres per ruas, ${namaBulan}`} catatan="Persen unit aktif di tiap status. Ruas paling tertinggal (persen sudah GR terendah) di atas.">
            <Grafik
              opsi={heatRuas}
              tinggi={Math.max(220, perRuas.length * 22 + 90)}
              label="Heatmap persen status pengadaan per ruas"
            />
          </Kartu>

          <Kartu judul={`Tabel progres per ruas, ${namaBulan}`} aksi={<button onClick={eksporRuas}>Ekspor CSV</button>} catatan="Diurutkan dari ruas yang paling tertinggal (persen unit yang sudah GR terendah).">
            <div className="tabel-wrap tinggi-terbatas">
              <table className="tabel">
                <thead>
                  <tr>
                    <th>Ruas</th>
                    <th className="num">Unit aktif</th>
                    {STATUS_PENGADAAN.map((s) => (
                      <th key={s} className="num"><Pill status={s} /></th>
                    ))}
                    <th className="num">% sudah GR</th>
                  </tr>
                </thead>
                <tbody>
                  {perRuas.map((r) => (
                    <tr key={r.ruas}>
                      <td>{r.ruas}</td>
                      <td className="num">{r.aktif}</td>
                      {STATUS_PENGADAAN.map((s) => (
                        <td key={s} className="num">{r[s] || <span className="muted">–</span>}</td>
                      ))}
                      <td className="num"><b>{pct(r.persenGr)}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Kartu>

          <Kartu judul={`Unit yang belum sampai GR, ${namaBulan}`} aksi={<button onClick={eksporTertahan}>Ekspor CSV</button>} catatan={`${tertahan.length} unit.`}>
            {tertahan.length > 0 && (
              <div className="tabel-wrap tinggi-terbatas">
                <table className="tabel">
                  <thead>
                    <tr><th>Status</th><th>Ruas</th><th>Jenis</th><th>Penyedia</th><th>No Pol</th><th>No PR</th><th>No PO</th></tr>
                  </thead>
                  <tbody>
                    {tertahan.map(({ unit: u, status }) => (
                      <tr key={u.id}>
                        <td><Pill status={status as keyof typeof WARNA_PENGADAAN} /></td>
                        <td>{u.ruas}</td><td>{u.jenis}</td><td>{u.penyedia}</td><td>{u.noPol ?? '–'}</td>
                        <td>{u.progres[b].pr ?? '–'}</td><td>{u.progres[b].po ?? '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Kartu>
        </>
      )}
    </div>
  );
}
