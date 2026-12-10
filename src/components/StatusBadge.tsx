import type { StatusKontrak } from '../analytics/kontrak';
import { STATUS } from './warna';

const GAYA: Record<StatusKontrak, { warna: string; ikon: string }> = {
  'Sudah berakhir': { warna: STATUS.kritis, ikon: '✕' },
  '≤ 3 bulan': { warna: STATUS.kritis, ikon: '!' },
  '≤ 6 bulan': { warna: STATUS.peringatan, ikon: '!' },
  '≤ 12 bulan': { warna: STATUS.netral, ikon: '•' },
  '> 12 bulan': { warna: STATUS.netral, ikon: '•' },
  'Tanpa tanggal': { warna: STATUS.netral, ikon: '?' },
};

/** Status selalu tampil sebagai ikon + teks, warna hanya penguat. */
export default function StatusBadge({ status }: { status: StatusKontrak }) {
  const g = GAYA[status];
  return (
    <span className="status-badge">
      <span className="status-ikon" style={{ background: g.warna }} aria-hidden>
        {g.ikon}
      </span>
      {status}
    </span>
  );
}
