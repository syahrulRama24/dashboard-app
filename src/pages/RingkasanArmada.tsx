import { useCallback, useMemo } from 'react';
import { hitungPer, ringkasanKpi, urutTerbanyak } from '../analytics/agregasi';
import FilterBar from '../components/FilterBar';
import Grafik from '../components/Grafik';
import Kartu from '../components/Kartu';
import KpiCard from '../components/KpiCard';
import { opsiDonut, opsiTreemap } from '../components/opsiGrafik';
import StackedBar from '../components/StackedBar';
import TabelRingkas from '../components/TabelRingkas';
import { WARNA, fmtAngka } from '../components/warna';
import { useData } from '../store/DataContext';
import { TAHUN_KOSONG, labelTahun } from '../store/filter';

export default function RingkasanArmada() {
  const { data, units, filter, setFilter } = useData();

  const kpi = useMemo(() => ringkasanKpi(units), [units]);
  const perPenyedia = useMemo(() => urutTerbanyak(hitungPer(units, (u) => u.penyedia)), [units]);
  const perRuas = useMemo(() => urutTerbanyak(hitungPer(units, (u) => u.ruas)), [units]);
  const perTahun = useMemo(
    () =>
      hitungPer(units, labelTahun).sort((a, b) =>
        a.kunci === TAHUN_KOSONG ? 1 : b.kunci === TAHUN_KOSONG ? -1 : a.kunci.localeCompare(b.kunci),
      ),
    [units],
  );

  const pilihPenyedia = useCallback((p: string) => setFilter({ ...filter, penyedia: [p] }), [filter, setFilter]);
  const pilihRuas = useCallback((r: string) => setFilter({ ...filter, ruas: [r] }), [filter, setFilter]);
  const donut = useMemo(
    () => opsiDonut([{ nama: 'MCS', nilai: kpi.mcs, warna: WARNA.MCS }, { nama: 'PJR', nilai: kpi.pjr, warna: WARNA.PJR }], { judulTengah: 'unit' }),
    [kpi.mcs, kpi.pjr],
  );
  const treemap = useMemo(() => opsiTreemap(perRuas), [perRuas]);
  const pilihJenis = useCallback((j: string) => (j === 'MCS' || j === 'PJR') && setFilter({ ...filter, jenis: j }), [filter, setFilter]);
  const pilihTahun = useCallback((t: string) => setFilter({ ...filter, tahun: [t] }), [filter, setFilter]);

  if (!data) return null;

  return (
    <div className="halaman">
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label="Total unit" nilai={fmtAngka(kpi.total)} catatan="kendaraan operasional" ikon="armada" />
        <KpiCard label="MCS / PJR" nilai={`${fmtAngka(kpi.mcs)} / ${fmtAngka(kpi.pjr)}`} catatan="Mobile Customer Service / Patroli Jalan Raya" ikon="komposisi" />
        <KpiCard label="Ruas" nilai={fmtAngka(kpi.ruas)} catatan="ruas tol" ikon="jalan" />
        <KpiCard label="Penyedia jasa" nilai={fmtAngka(kpi.penyedia)} catatan="vendor sewa" ikon="gedung" />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-1-2">
            <Kartu judul="Komposisi MCS vs PJR" catatan="Klik potongan untuk memfilter jenis.">
              <Grafik opsi={donut} tinggi={260} label="Donut komposisi unit MCS dan PJR" onKlik={(p) => pilihJenis(p.name)} />
            </Kartu>
            <Kartu judul="Unit per penyedia jasa" catatan="Klik bar untuk memfilter penyedia.">
              <StackedBar rows={perPenyedia} horizontal tinggi={Math.max(260, perPenyedia.length * 30 + 60)} onKlik={pilihPenyedia} />
            </Kartu>
          </div>
          <Kartu judul="Unit per tahun kendaraan" catatan="MCS dan PJR berdampingan. Klik kolom untuk memfilter tahun.">
            <StackedBar rows={perTahun} berkelompok tinggi={280} onKlik={pilihTahun} />
          </Kartu>
          <Kartu
            judul="Peta unit per ruas"
            catatan={`${perRuas.length} ruas. Luas kotak = jumlah unit; makin gelap (navy) makin banyak, oranye paling sedikit. Arahkan kursor untuk rincian MCS/PJR, klik kotak untuk memfilter ruas.`}
          >
            <Grafik opsi={treemap} tinggi={420} label="Treemap jumlah unit per ruas" onKlik={(p) => pilihRuas(p.name)} />
          </Kartu>
          <Kartu judul="Tabel unit per ruas">
            <TabelRingkas judulKunci="Ruas" rows={perRuas} namaFile="unit-per-ruas.csv" />
          </Kartu>
        </>
      )}
    </div>
  );
}
