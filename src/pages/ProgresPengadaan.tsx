import { useMemo, useState } from 'react';
import { keCsv } from '../analytics/agregasi';
import { STATUS_PENGADAAN, bulanBawaan, funnel, hitungStatus, persen, statusPerBulan, statusPerRuas, unitTertahan } from '../analytics/pengadaan';
import FilterBar from '../components/FilterBar';
import KpiCard from '../components/KpiCard';
import PilihBulan from '../components/PilihBulan';
import StatusBar from '../components/StatusBar';
import { unduhCsv } from '../components/TabelRingkas';
import { WARNA_PENGADAAN, fmtAngka } from '../components/warna';
import { BULAN } from '../model/types';
import { useData } from '../store/DataContext';

const SERI = STATUS_PENGADAAN.map((s) => ({ nama: s, warna: WARNA_PENGADAAN[s] }));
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

  const nilaiBulan = useMemo(() => STATUS_PENGADAAN.map((s) => perBulan.map((r) => r[s])), [perBulan]);
  const tahap = useMemo(
    () => ({
      kategori: ['Sudah PR', 'Sudah PO', 'Sudah GR', 'Sudah ditagih'],
      nilai: [[f.pr, f.po, f.gr, f.tertagih]],
    }),
    [f.pr, f.po, f.gr, f.tertagih],
  );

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
        <KpiCard label={`Unit aktif ${namaBulan}`} nilai={fmtAngka(f.aktif)} catatan="punya Nilai Kontrak di bulan ini" />
        <KpiCard label="Sudah PR" nilai={pct(persen(f.pr, f.aktif))} catatan={`${fmtAngka(f.pr)} unit`} />
        <KpiCard label="Sudah PO" nilai={pct(persen(f.po, f.aktif))} catatan={`${fmtAngka(f.po)} unit`} />
        <KpiCard label="Sudah GR" nilai={pct(persen(f.gr, f.aktif))} catatan={`${fmtAngka(f.gr)} unit`} />
        <KpiCard label="Sudah ditagih" nilai={pct(persen(f.tertagih, f.aktif))} catatan={`${fmtAngka(f.tertagih)} unit`} />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-2">
            <section className="kartu">
              <h3>Tahap pengadaan, {namaBulan}</h3>
              <p className="muted kecil">Jumlah unit yang sudah melewati tiap tahap, dari {fmtAngka(f.aktif)} unit aktif.</p>
              <div className="funnel">
                {tahap.kategori.map((k, i) => {
                  const n = tahap.nilai[0][i];
                  return (
                    <div className="funnel-baris" key={k}>
                      <span className="funnel-label">{k}</span>
                      <div className="funnel-jalur">
                        <div className="funnel-isi" style={{ width: `${persen(n, f.aktif)}%`, background: WARNA_PENGADAAN[STATUS_PENGADAAN[i + 1]] }} />
                      </div>
                      <span className="funnel-nilai">
                        {fmtAngka(n)} <span className="muted">({pct(persen(n, f.aktif))})</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
            <section className="kartu">
              <h3>Status pengadaan per bulan, 2026</h3>
              <p className="muted kecil">Porsi unit aktif per status. Klik bar untuk memilih bulan.</p>
              <StatusBar kategori={[...BULAN]} seri={SERI} nilai={nilaiBulan} persen tinggi={280} onKlik={setBulan} />
            </section>
          </div>

          <section className="kartu">
            <div className="kartu-head">
              <h3>Progres per ruas, {namaBulan}</h3>
              <button onClick={eksporRuas}>Ekspor CSV</button>
            </div>
            <p className="muted kecil">Diurutkan dari ruas yang paling tertinggal (persen unit yang sudah GR terendah).</p>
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
          </section>

          <section className="kartu">
            <div className="kartu-head">
              <h3>Unit yang belum sampai GR, {namaBulan}</h3>
              <button onClick={eksporTertahan}>Ekspor CSV</button>
            </div>
            <p className="muted kecil">{tertahan.length} unit.</p>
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
          </section>
        </>
      )}
    </div>
  );
}
