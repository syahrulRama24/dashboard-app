import { useMemo, useState } from 'react';
import { keCsv } from '../analytics/agregasi';
import { daftarKontrak, kpiKontrak, labelBulanIni, ruasPerKuartalAkhir, statusKontrak, timelineAkhirKontinu } from '../analytics/kontrak';
import FilterBar from '../components/FilterBar';
import Grafik from '../components/Grafik';
import Kartu from '../components/Kartu';
import KpiCard from '../components/KpiCard';
import { opsiArea, opsiHeatmap } from '../components/opsiGrafik';
import StatusBadge from '../components/StatusBadge';
import { unduhCsv } from '../components/TabelRingkas';
import { WARNA, fmtAngka } from '../components/warna';
import { useData } from '../store/DataContext';

const fmtTgl = (d: Date | null) => (d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '–');
const RENTANG = [
  { id: '3', label: '≤ 3 bulan', cocok: (s: number) => s <= 3 },
  { id: '6', label: '≤ 6 bulan', cocok: (s: number) => s <= 6 },
  { id: '12', label: '≤ 12 bulan', cocok: (s: number) => s <= 12 },
  { id: 'semua', label: 'Semua', cocok: () => true },
] as const;

export default function KontrakBerakhir() {
  const { data, units } = useData();
  const [rentang, setRentang] = useState<(typeof RENTANG)[number]['id']>('12');
  const kpi = useMemo(() => kpiKontrak(units), [units]);
  const timeline = useMemo(() => timelineAkhirKontinu(units), [units]);
  const area = useMemo(() => {
    const bulanIni = labelBulanIni();
    const kat = timeline.map((r) => r.kunci);
    return opsiArea(
      kat,
      (['MCS', 'PJR'] as const).map((j) => ({ nama: j, nilai: timeline.map((r) => r[j]), warna: WARNA[j] })),
      { bertumpuk: true, penanda: kat.includes(bulanIni) ? { kategori: bulanIni, label: 'Bulan ini' } : undefined },
    );
  }, [timeline]);
  const peta = useMemo(() => ruasPerKuartalAkhir(units), [units]);
  const heatmap = useMemo(() => opsiHeatmap(peta.kolom, peta.ruas, peta.nilai), [peta]);
  const kontrak = useMemo(() => daftarKontrak(units), [units]);
  const r = RENTANG.find((x) => x.id === rentang)!;
  const detail = useMemo(
    () => units.filter((u) => u.sisaBulan !== null && r.cocok(u.sisaBulan)).sort((a, b) => (a.sisaBulan ?? 0) - (b.sisaBulan ?? 0) || a.ruas.localeCompare(b.ruas)),
    [units, r],
  );

  if (!data) return null;

  const ekspor = () =>
    unduhCsv(
      `kontrak-berakhir-${rentang}.csv`,
      keCsv(
        ['Ruas', 'Jenis', 'Penyedia', 'Nomor kontrak', 'No Pol', 'No Lambung', 'Akhir kontrak', 'Sisa bulan', 'Status'],
        detail.map((u) => [u.ruas, u.jenis, u.penyedia, u.nomorKontrak, u.noPol ?? '', u.noLambung ?? '', u.akhirKontrak?.toISOString().slice(0, 10) ?? '', u.sisaBulan ?? '', statusKontrak(u.sisaBulan)]),
      ),
    );

  return (
    <div className="halaman">
      <FilterBar />
      <div className="kpi-baris">
        <KpiCard label="Berakhir ≤ 3 bulan" nilai={fmtAngka(kpi.dalam3)} catatan="unit, segera perpanjang" ikon="peringatan" />
        <KpiCard label="Berakhir ≤ 6 bulan" nilai={fmtAngka(kpi.dalam6)} catatan="unit" ikon="kalender" />
        <KpiCard label="Berakhir ≤ 12 bulan" nilai={fmtAngka(kpi.dalam12)} catatan="unit" ikon="kalender" />
        <KpiCard label="Sudah berakhir" nilai={fmtAngka(kpi.berakhir)} catatan="unit, sisa bulan negatif" ikon="dokumen" />
      </div>
      {units.length === 0 ? (
        <div className="notice info">Tidak ada unit yang cocok dengan filter.</div>
      ) : (
        <>
          <Kartu judul="Jumlah unit per bulan berakhirnya kontrak" catatan="Area bertumpuk MCS + PJR. Sisa bulan dihitung dengan rumus Excel INT((akhir − hari ini)/30).">
            <Grafik opsi={area} tinggi={300} label="Grafik area jumlah unit per bulan akhir kontrak" />
          </Kartu>
          <Kartu judul="Peta ruas × kuartal berakhirnya kontrak" catatan="Makin gelap = makin banyak unit yang kontraknya berakhir di kuartal itu. Ruas yang paling cepat berakhir di atas.">
            <Grafik opsi={heatmap} tinggi={Math.max(240, peta.ruas.length * 22 + 90)} label="Heatmap ruas terhadap kuartal akhir kontrak" />
          </Kartu>
          <Kartu judul="Daftar kontrak, urut dari yang paling dekat berakhir">
            <div className="tabel-wrap tinggi-terbatas">
              <table className="tabel">
                <thead>
                  <tr><th>Status</th><th>Nomor kontrak</th><th>Penyedia</th><th>Ruas</th><th className="num">MCS</th><th className="num">PJR</th><th>Akhir</th><th className="num">Sisa bulan</th></tr>
                </thead>
                <tbody>
                  {kontrak.map((k) => (
                    <tr key={`${k.nomorKontrak}|${k.penyedia}`}>
                      <td><StatusBadge status={k.status} /></td>
                      <td>{k.nomorKontrak}</td>
                      <td>{k.penyedia}</td>
                      <td title={k.ruas.join(', ')}>{k.ruas.length === 1 ? k.ruas[0] : `${k.ruas.length} ruas`}</td>
                      <td className="num">{k.mcs}</td>
                      <td className="num">{k.pjr}</td>
                      <td>{fmtTgl(k.akhir)}</td>
                      <td className="num">{k.sisaBulan ?? '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Kartu>
          <Kartu
            judul="Detail unit yang kontraknya berakhir"
            catatan={`${detail.length} unit.`}
            aksi={
              <>
                <div className="segmen" role="group" aria-label="Rentang">
                  {RENTANG.map((x) => (
                    <button key={x.id} className={x.id === rentang ? 'active' : ''} onClick={() => setRentang(x.id)}>{x.label}</button>
                  ))}
                </div>
                <button onClick={ekspor}>Ekspor CSV</button>
              </>
            }
          >
            <div className="tabel-wrap tinggi-terbatas">
              <table className="tabel">
                <thead>
                  <tr><th>Status</th><th>Ruas</th><th>Jenis</th><th>Penyedia</th><th>No Pol</th><th>No Lambung</th><th>Akhir</th><th className="num">Sisa bulan</th></tr>
                </thead>
                <tbody>
                  {detail.map((u) => (
                    <tr key={u.id}>
                      <td><StatusBadge status={statusKontrak(u.sisaBulan)} /></td>
                      <td>{u.ruas}</td><td>{u.jenis}</td><td>{u.penyedia}</td><td>{u.noPol ?? '–'}</td><td>{u.noLambung ?? '–'}</td>
                      <td>{fmtTgl(u.akhirKontrak)}</td><td className="num">{u.sisaBulan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Kartu>
        </>
      )}
    </div>
  );
}
