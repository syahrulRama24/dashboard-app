import { useCallback, useMemo } from 'react';
import { urutTerbanyak } from '../analytics/agregasi';
import { biayaPer, kpiBiaya, perBulan, sebaranHarga, unitDenganHps } from '../analytics/biaya';
import FilterBar from '../components/FilterBar';
import Grafik from '../components/Grafik';
import Kartu from '../components/Kartu';
import KpiCard from '../components/KpiCard';
import { opsiArea, opsiCombo, opsiDonut, opsiScatterHps, opsiTreemap } from '../components/opsiGrafik';
import StackedBar from '../components/StackedBar';
import TabelRingkas from '../components/TabelRingkas';
import { TEMA, fmtRupiah, fmtRupiahRingkas } from '../components/warna';
import { BULAN } from '../model/types';
import { useData } from '../store/DataContext';

export default function BiayaSewa() {
  const { data, units, filter, setFilter } = useData();
  const kpi = useMemo(() => kpiBiaya(units), [units]);
  const nilai = useMemo(() => perBulan(units, 'nilaiKontrak'), [units]);
  const tagihan = useMemo(() => perBulan(units, 'tagihan'), [units]);
  const perPenyedia = useMemo(() => urutTerbanyak(biayaPer(units, (u) => u.penyedia)), [units]);
  const perRuas = useMemo(() => urutTerbanyak(biayaPer(units, (u) => u.ruas)), [units]);
  const ruasPenyedia = useMemo(() => urutTerbanyak(biayaPer(units, (u) => `${u.ruas} · ${u.penyedia}`)), [units]);
  const sebaran = useMemo(() => sebaranHarga(units), [units]);
  const hps = useMemo(() => unitDenganHps(units), [units]);

  const combo = useMemo(
    () =>
      opsiCombo(
        [...BULAN],
        { nama: 'Nilai kontrak', nilai: nilai.map((r) => r.total), warna: TEMA.navy },
        // Maret tidak punya kolom TAGIHAN: tampil sebagai celah, bukan nol.
        { nama: 'Tagihan', nilai: tagihan.map((r, i) => (i === 2 && r.total === 0 ? null : r.total)), warna: TEMA.oranye },
        fmtRupiah,
        fmtRupiahRingkas,
      ),
    [nilai, tagihan],
  );
  const kumulatif = useMemo(() => {
    const kum = (xs: number[]) => xs.reduce<number[]>((a, x) => [...a, (a.at(-1) ?? 0) + x], []);
    return opsiArea(
      [...BULAN],
      [
        { nama: 'Nilai kontrak kumulatif', nilai: kum(nilai.map((r) => r.total)), warna: TEMA.navy },
        { nama: 'Tagihan kumulatif', nilai: kum(tagihan.map((r) => r.total)), warna: TEMA.pink },
      ],
      { format: fmtRupiah, formatSumbu: fmtRupiahRingkas },
    );
  }, [nilai, tagihan]);
  const donutPenyedia = useMemo(() => opsiDonut(perPenyedia.map((r) => ({ nama: r.kunci, nilai: r.total })), { format: fmtRupiahRingkas, judulTengah: 'per bulan' }), [perPenyedia]);
  const treemapRuas = useMemo(() => opsiTreemap(perRuas, fmtRupiahRingkas), [perRuas]);
  const scatter = useMemo(
    () =>
      opsiScatterHps(
        hps.filter((u) => u.hargaSatuan !== null).map((u) => ({ x: u.hps!, y: u.hargaSatuan!, jenis: u.jenis, label: `${u.ruas} · ${u.noPol ?? u.penyedia}` })),
        fmtRupiah,
        fmtRupiahRingkas,
      ),
    [hps],
  );

  const pilihPenyedia = useCallback((p: string) => setFilter({ ...filter, penyedia: [p] }), [filter, setFilter]);
  const pilihRuas = useCallback((r: string) => setFilter({ ...filter, ruas: [r] }), [filter, setFilter]);

  if (!data) return null;
  const rp = fmtRupiahRingkas;

  return (
    <div className="halaman">
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label="Biaya sewa per bulan" nilai={rp(kpi.biayaBulanan)} catatan={kpi.tanpaHarga ? `${kpi.tanpaHarga} unit tanpa harga satuan` : 'Σ harga satuan × unit'} ikon="uang" />
        <KpiCard label="Rata-rata harga MCS" nilai={kpi.rataMcs === null ? '–' : rp(kpi.rataMcs)} catatan="per unit per bulan" ikon="armada" />
        <KpiCard label="Rata-rata harga PJR" nilai={kpi.rataPjr === null ? '–' : rp(kpi.rataPjr)} catatan="per unit per bulan" ikon="armada" />
        <KpiCard label="Nilai kontrak 2026" nilai={rp(kpi.nilaiKontrakTahun)} catatan="Σ NILAI KONTRAK Jan–Des" ikon="dokumen" />
        <KpiCard label="Tagihan 2026" nilai={rp(kpi.tagihanTahun)} catatan="Σ TAGIHAN Jan–Des" ikon="tagihan" />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-2">
            <Kartu
              judul="Nilai kontrak vs tagihan per bulan, 2026"
              catatan={
                <>
                  Batang = NILAI KONTRAK, garis = TAGIHAN. Blok Maret tidak punya kolom TAGIHAN (garis terputus).
                  {(data.kualitas.tagihanJanggal?.length ?? 0) > 0 && ` ${data.kualitas.tagihanJanggal.length} nilai tagihan janggal tidak dihitung (lihat Laporan data).`}
                </>
              }
            >
              <Grafik opsi={combo} tinggi={300} label="Grafik kombinasi nilai kontrak dan tagihan per bulan" />
            </Kartu>
            <Kartu judul="Akumulasi nilai kontrak vs tagihan, 2026" catatan="Jarak antara dua area = nilai kontrak yang belum ditagih sampai bulan tersebut.">
              <Grafik opsi={kumulatif} tinggi={300} label="Grafik area kumulatif nilai kontrak dan tagihan" />
            </Kartu>
          </div>
          <div className="grid-2">
            <Kartu judul="Porsi biaya sewa per bulan per penyedia" catatan="Harga satuan × unit. Klik potongan untuk memfilter penyedia.">
              <Grafik opsi={donutPenyedia} tinggi={300} label="Donut porsi biaya per penyedia" onKlik={(p) => pilihPenyedia(p.name)} />
            </Kartu>
            <Kartu judul="Sebaran harga satuan" catatan="Jumlah unit per rentang harga sewa per bulan.">
              <StackedBar rows={sebaran} tinggi={300} />
            </Kartu>
          </div>
          <Kartu judul="Peta biaya sewa per bulan per ruas" catatan={`${perRuas.length} ruas. Luas kotak = biaya sewa per bulan; makin gelap (navy) makin besar. Klik kotak untuk memfilter ruas.`}>
            <Grafik opsi={treemapRuas} tinggi={420} label="Treemap biaya sewa per ruas" onKlik={(p) => pilihRuas(p.name)} />
          </Kartu>
          <Kartu judul="Harga kontrak vs HPS" catatan={`Hanya ${hps.length} unit yang kolom HPS-nya terisi. Titik di atas garis putus-putus = harga di atas HPS.`}>
            {hps.length > 0 && (
              <>
                <Grafik opsi={scatter} tinggi={340} label="Scatter harga kontrak terhadap HPS" />
                <details className="bagian">
                  <summary>Lihat tabel {hps.length} unit</summary>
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
                </details>
              </>
            )}
          </Kartu>
          <Kartu judul="Tabel biaya sewa per bulan per ruas dan penyedia">
            <TabelRingkas judulKunci="Ruas · Penyedia" rows={ruasPenyedia} namaFile="biaya-per-ruas-penyedia.csv" format={fmtRupiah} />
          </Kartu>
        </>
      )}
    </div>
  );
}
