import type { DataDashboard } from '../model/types';

interface Props {
  data: DataDashboard;
  onTutup: () => void;
}

function Bagian({ judul, jumlah, children }: { judul: string; jumlah: number; children: React.ReactNode }) {
  return (
    <details className="bagian" open={jumlah > 0 && jumlah <= 10}>
      <summary>
        {judul} <span className={jumlah ? 'badge warn' : 'badge ok'}>{jumlah}</span>
      </summary>
      {jumlah ? children : <p className="muted">Tidak ada.</p>}
    </details>
  );
}

export default function LaporanKualitas({ data, onTutup }: Props) {
  const k = data.kualitas;
  const mcs = data.units.filter((u) => u.jenis === 'MCS').length;
  return (
    <section className="laporan">
      <div className="laporan-head">
        <h2>Laporan kualitas data</h2>
        <button onClick={onTutup}>Tutup</button>
      </div>
      <p>
        <b>{k.barisDibaca}</b> unit terbaca dari sheet <i>DB Pivot</i> ({mcs} MCS, {k.barisDibaca - mcs} PJR).
      </p>
      <Bagian judul="Baris dilewati" jumlah={k.barisDilewati.length}>
        <ul>{k.barisDilewati.map((b) => <li key={b.baris}>Baris {b.baris}: {b.alasan}</li>)}</ul>
      </Bagian>
      <Bagian judul="Nama penyedia digabung" jumlah={k.penyediaDigabung.length}>
        <ul>{k.penyediaDigabung.map((p) => <li key={p.asli}>"{p.asli}" ({p.jumlah} unit) → "{p.menjadi}"</li>)}</ul>
      </Bagian>
      <Bagian judul="Unit tanpa penyedia jasa" jumlah={k.unitTanpaPenyedia.length}>
        <p>Baris {k.unitTanpaPenyedia.join(', ')}</p>
      </Bagian>
      <Bagian judul="Isi NO POL yang sama di lebih dari satu unit" jumlah={k.noPolDuplikat.length}>
        <p>{k.noPolDuplikat.join(', ')}</p>
      </Bagian>
      <Bagian judul="Nilai rupiah/angka gagal dibaca" jumlah={k.nilaiGagalDibaca.length}>
        <ul>{k.nilaiGagalDibaca.map((n, i) => <li key={i}>Baris {n.baris}, {n.kolom}: "{n.nilai}"</li>)}</ul>
      </Bagian>
      <Bagian judul="Tagihan janggal (tidak dijumlahkan)" jumlah={k.tagihanJanggal?.length ?? 0}>
        <p className="muted">Nilai lebih dari 10× harga satuan, kemungkinan nomor dokumen yang terisi di kolom TAGIHAN.</p>
        <ul>{(k.tagihanJanggal ?? []).map((t, i) => <li key={i}>Baris {t.baris}, {t.bulan}: {t.nilai.toLocaleString('id-ID')}</li>)}</ul>
      </Bagian>
      <Bagian judul="Sisa bulan di Excel berbeda dengan hitungan hari ini" jumlah={k.sisaBulanBerbeda.length}>
        <ul>{k.sisaBulanBerbeda.map((s) => <li key={s.baris}>Baris {s.baris}: Excel {s.excel} bulan, dihitung {s.dihitung} bulan</li>)}</ul>
      </Bagian>
    </section>
  );
}
