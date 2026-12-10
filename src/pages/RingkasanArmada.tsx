import { useCallback, useMemo } from 'react';
import { hitungPer, ringkasanKpi, urutTerbanyak } from '../analytics/agregasi';
import FilterBar from '../components/FilterBar';
import KpiCard from '../components/KpiCard';
import StackedBar from '../components/StackedBar';
import TabelRingkas from '../components/TabelRingkas';
import { fmtAngka } from '../components/warna';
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
  const pilihTahun = useCallback((t: string) => setFilter({ ...filter, tahun: [t] }), [filter, setFilter]);

  if (!data) return null;

  return (
    <div className="halaman">
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label="Total unit" nilai={fmtAngka(kpi.total)} />
        <KpiCard label="MCS / PJR" nilai={`${fmtAngka(kpi.mcs)} / ${fmtAngka(kpi.pjr)}`} catatan="Mobile Customer Service / Patroli Jalan Raya" />
        <KpiCard label="Ruas" nilai={fmtAngka(kpi.ruas)} />
        <KpiCard label="Penyedia jasa" nilai={fmtAngka(kpi.penyedia)} />
      </div>

      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <div className="grid-2">
            <section className="kartu">
              <h3>Unit per penyedia jasa</h3>
              <p className="muted kecil">Klik bar untuk memfilter penyedia.</p>
              <StackedBar rows={perPenyedia} horizontal tinggi={Math.max(220, perPenyedia.length * 34 + 60)} onKlik={pilihPenyedia} />
            </section>
            <section className="kartu">
              <h3>Unit per tahun kendaraan</h3>
              <p className="muted kecil">Klik bar untuk memfilter tahun.</p>
              <StackedBar rows={perTahun} tinggi={Math.max(220, perPenyedia.length * 34 + 60)} onKlik={pilihTahun} />
            </section>
          </div>
          <section className="kartu">
            <h3>Unit per ruas</h3>
            <p className="muted kecil">{perRuas.length} ruas, diurutkan dari unit terbanyak. Klik bar untuk memfilter ruas.</p>
            <StackedBar rows={perRuas} horizontal tinggi={perRuas.length * 26 + 60} onKlik={pilihRuas} />
          </section>
          <section className="kartu">
            <h3>Tabel unit per ruas</h3>
            <TabelRingkas judulKunci="Ruas" rows={perRuas} namaFile="unit-per-ruas.csv" />
          </section>
        </>
      )}
    </div>
  );
}
