export default function KpiCard({ label, nilai, catatan }: { label: string; nilai: string; catatan?: string }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-nilai">{nilai}</div>
      {catatan && <div className="kpi-catatan">{catatan}</div>}
    </div>
  );
}
