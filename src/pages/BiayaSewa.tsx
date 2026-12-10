import { useCallback, useMemo } from 'react';
import { urutTerbanyak } from '../analytics/agregasi';
import { biayaPer, kpiBiaya, perBulan, sebaranHarga, unitDenganHps } from '../analytics/biaya';
import FilterBar from '../components/FilterBar';
import KpiCard from '../components/KpiCard';
import StackedBar from '../components/StackedBar';
import TabelRingkas from '../components/TabelRingkas';
import { fmtRupiah, fmtRupiahRingkas } from '../components/warna';
import { useData } from '../store/DataContext';

export default function BiayaSewa() {
  const { data, units, filter, setFilter } = useData();
  const kpi = useMemo(() => kpiBiaya(units), [units]);
  const nilai = useMemo(() => perBulan(units, 'nilaiKontrak'), [units]);
  const tagihan = useMemo(() => perBulan(units, 'tagihan'), [units]);
  const maks = useMemo(() => Math.max(...nilai.map((r) => r.total), ...tagihan.map((r) => r.total), 1), [nilai, tagihan]);
  const perPenyedia = useMemo(() => urutTerbanyak(biayaPer(units, (u) => u.penyedia)), [units]);
  const perRuas = useMemo(() => urutTerbanyak(biayaPer(units, (u) => u.ruas)), [units]);
  const ruasPenyedia = useMemo(() => urutTerbanyak(biayaPer(units, (u) => `${u.ruas} · ${u.penyedia}`)), [units]);
  const sebaran = useMemo(() => sebaranHarga(units), [units]);
  const hps = useMemo(() => unitDenganHps(units), [units]);

  const pilihPenyedia = useCallback((p: string) => setFilter({ ...filter, penyedia: [p] }), [filter, setFilter]);
  const pilihRuas = useCallback((r: string) => setFilter({ ...filter, ruas: [r] }), [filter, setFilter]);

  if (!data) return null;
  const rp = fmtRupiahRingkas;

  return (
    <div className="halaman">
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label="Biaya sewa per bulan" nilai={rp(kpi.biayaBulanan)} catatan={kpi.tanpaHarga ? `${kpi.tanpaHarga} unit tanpa harga satuan` : 'Σ harga satuan × unit'} />
        <KpiCard label="Rata-rata harga MCS" nilai={kpi.rataMcs === null ? '–' : rp(kpi.rataMcs)} catatan="per unit per bulan" />
        <KpiCard label="Rata-rata harga PJR" nilai={kpi.rataPjr === null ? '–' : rp(kpi.rataPjr)} catatan="per unit per bulan" />
        <KpiCard label="Nilai kontrak 2026" nilai={rp(kpi.nilaiKontrakTahun)} catatan="Σ NILAI KONTRAK Jan–Des" />
        <KpiCard label="Tagihan 2026" nilai={rp(kpi.tagihanTahun)} catatan="Σ TAGIHAN Jan–Des" />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-2">
            <section className="kartu">
              <h3>Nilai kontrak per bulan, 2026</h3>
              <p className="muted kecil">Sesuai kolom NILAI KONTRAK tiap bulan. Tidak semua unit terisi setiap bulan, jadi naik-turunnya mencerminkan kelengkapan data.</p>
              <StackedBar rows={nilai} tinggi={300} format={fmtRupiah} formatSumbu={rp} maxNilai={maks} tanpaLabelTotal />
            </section>
            <section className="kartu">
              <h3>Tagihan per bulan, 2026</h3>
              <p className="muted kecil">
                Skala sama dengan grafik nilai kontrak. Blok Maret tidak punya kolom TAGIHAN.
                {(data.kualitas.tagihanJanggal?.length ?? 0) > 0 && ` ${data.kualitas.tagihanJanggal.length} nilai tagihan janggal tidak dihitung (lihat Laporan data).`}
              </p>
              <StackedBar rows={tagihan} tinggi={300} format={fmtRupiah} formatSumbu={rp} maxNilai={maks} tanpaLabelTotal />
            </section>
          </div>
          <div className="grid-2">
            <section className="kartu">
              <h3>Biaya sewa per bulan per penyedia jasa</h3>
              <p className="muted kecil">Harga satuan × unit. Klik bar untuk memfilter penyedia.</p>
              <StackedBar rows={perPenyedia} horizontal tinggi={Math.max(240, perPenyedia.length * 34 + 60)} format={fmtRupiah} formatSumbu={rp} onKlik={pilihPenyedia} />
            </section>
            <section className="kartu">
              <h3>Sebaran harga satuan</h3>
              <p className="muted kecil">Jumlah unit per rentang harga sewa per bulan.</p>
              <StackedBar rows={sebaran} tinggi={Math.max(240, perPenyedia.length * 34 + 60)} />
            </section>
          </div>
          <section className="kartu">
            <h3>Biaya sewa per bulan per ruas</h3>
            <p className="muted kecil">{perRuas.length} ruas, urut terbesar. Klik bar untuk memfilter ruas.</p>
            <StackedBar rows={perRuas} horizontal tinggi={perRuas.length * 26 + 60} format={fmtRupiah} formatSumbu={rp} onKlik={pilihRuas} />
          </section>
          <section className="kartu">
            <h3>Harga kontrak vs HPS</h3>
            <p className="muted kecil">Hanya {hps.length} unit yang kolom HPS-nya terisi.</p>
            {hps.length > 0 && (
              <div className="tabel-wrap">
                <table className="tabel">
                  <thead>
                    <tr><th>Ruas</th><th>Jenis</th><th>Penyedia</th><th>No Pol</th><th className="num">Harga satuan</th><th className="num">HPS</th><th className="num">% thd HPS</th></tr>
                  </thead>
                  <tbody>
                    {hps.map((u) => {
                      const persen = u.hargaSatuan !== null && u.hps ? (u.hargaSatuan / u.hps) * 100 : null;
                      return (
                        <tr key={u.id}>
                          <td>{u.ruas}</td><td>{u.jenis}</td><td>{u.penyedia}</td><td>{u.noPol ?? '–'}</td>
                          <td className="num">{u.hargaSatuan === null ? '–' : fmtRupiah(u.hargaSatuan)}</td>
                          <td className="num">{fmtRupiah(u.hps!)}</td>
                          <td className="num">{persen === null ? '–' : `${persen.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="kartu">
            <h3>Tabel biaya sewa per bulan per ruas dan penyedia</h3>
            <TabelRingkas judulKunci="Ruas · Penyedia" rows={ruasPenyedia} namaFile="biaya-per-ruas-penyedia.csv" format={fmtRupiah} />
          </section>
        </>
      )}
    </div>
  );
}
