import { BULAN } from '../model/types';

export default function PilihBulan({ bulan, onUbah }: { bulan: number; onUbah: (b: number) => void }) {
  return (
    <label className="pilih-bulan">
      <span className="muted">Bulan:</span>
      <select value={bulan} onChange={(e) => onUbah(Number(e.target.value))}>
        {BULAN.map((b, i) => (
          <option key={b} value={i}>
            {b} 2026
          </option>
        ))}
      </select>
    </label>
  );
}
