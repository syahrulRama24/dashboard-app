import { useMemo, useState } from 'react';
import { keCsv, type BarisRingkas } from '../analytics/agregasi';
import { fmtAngka } from './warna';

type Kolom = 'kunci' | 'MCS' | 'PJR' | 'total';

interface Props {
  judulKunci: string;
  rows: BarisRingkas[];
  namaFile: string;
  format?: (n: number) => string;
}

export function unduhCsv(namaFile: string, isi: string) {
  const url = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}

export default function TabelRingkas({ judulKunci, rows, namaFile, format = fmtAngka }: Props) {
  const [urut, setUrut] = useState<{ kolom: Kolom; naik: boolean }>({ kolom: 'total', naik: false });
  const terurut = useMemo(() => {
    const k = urut.kolom;
    const s = [...rows].sort((a, b) => (k === 'kunci' ? a.kunci.localeCompare(b.kunci, 'id') : a[k] - b[k]));
    return urut.naik ? s : s.reverse();
  }, [rows, urut]);
  const jumlah = rows.reduce((t, r) => ({ MCS: t.MCS + r.MCS, PJR: t.PJR + r.PJR, total: t.total + r.total }), { MCS: 0, PJR: 0, total: 0 });

  const kolom: [Kolom, string][] = [['kunci', judulKunci], ['MCS', 'MCS'], ['PJR', 'PJR'], ['total', 'Total']];
  const klik = (k: Kolom) => setUrut((u) => ({ kolom: k, naik: u.kolom === k ? !u.naik : k === 'kunci' }));

  return (
    <div className="tabel-wrap">
      <div className="tabel-aksi">
        <button
          onClick={() =>
            unduhCsv(namaFile, keCsv([judulKunci, 'MCS', 'PJR', 'Total'], terurut.map((r) => [r.kunci, r.MCS, r.PJR, r.total])))
          }
        >
          Ekspor CSV
        </button>
      </div>
      <table className="tabel">
        <thead>
          <tr>
            {kolom.map(([k, l]) => (
              <th key={k} className={k === 'kunci' ? '' : 'num'} onClick={() => klik(k)} aria-sort={urut.kolom === k ? (urut.naik ? 'ascending' : 'descending') : 'none'}>
                {l} {urut.kolom === k ? (urut.naik ? '▲' : '▼') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {terurut.map((r) => (
            <tr key={r.kunci}>
              <td>{r.kunci}</td>
              <td className="num">{format(r.MCS)}</td>
              <td className="num">{format(r.PJR)}</td>
              <td className="num">{format(r.total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Jumlah</td>
            <td className="num">{format(jumlah.MCS)}</td>
            <td className="num">{format(jumlah.PJR)}</td>
            <td className="num">{format(jumlah.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
