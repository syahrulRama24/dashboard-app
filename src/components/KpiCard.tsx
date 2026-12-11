import { Ilustrasi, type NamaIlustrasi } from './Ikon';

export default function KpiCard({ label, nilai, catatan, ikon }: { label: string; nilai: string; catatan?: string; ikon?: NamaIlustrasi }) {
  return (
    <div className="kpi">
      <div className="kpi-isi">
        <div>
          <div className="kpi-nilai">{nilai}</div>
          {catatan && <div className="kpi-catatan">{catatan}</div>}
        </div>
        {ikon && <Ilustrasi nama={ikon} />}
      </div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}
