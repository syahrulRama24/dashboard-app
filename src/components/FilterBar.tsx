import { useData } from '../store/DataContext';
import { FILTER_KOSONG, filterAktif } from '../store/filter';
import MultiPilih from './MultiPilih';

export default function FilterBar() {
  const { filter, setFilter, opsi } = useData();
  return (
    <div className="filterbar">
      <div className="segmen" role="group" aria-label="Jenis kendaraan">
        {(['Semua', 'MCS', 'PJR'] as const).map((j) => (
          <button key={j} className={filter.jenis === j ? 'active' : ''} onClick={() => setFilter({ ...filter, jenis: j })}>
            {j}
          </button>
        ))}
      </div>
      <MultiPilih label="Ruas" opsi={opsi.ruas} terpilih={filter.ruas} onUbah={(ruas) => setFilter({ ...filter, ruas })} />
      <MultiPilih label="Penyedia" opsi={opsi.penyedia} terpilih={filter.penyedia} onUbah={(penyedia) => setFilter({ ...filter, penyedia })} />
      <MultiPilih label="Tahun" opsi={opsi.tahun} terpilih={filter.tahun} onUbah={(tahun) => setFilter({ ...filter, tahun })} />
      {filterAktif(filter) && (
        <button className="link" onClick={() => setFilter(FILTER_KOSONG)}>
          Reset filter
        </button>
      )}
    </div>
  );
}
