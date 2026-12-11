import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DataDashboard, Unit } from '../model/types';
import { FILTER_KOSONG, opsiFilter, terapkanFilter, type Filter } from './filter';

interface Nilai {
  data: DataDashboard | null;
  /** Unit setelah filter global. */
  units: Unit[];
  filter: Filter;
  setFilter: (f: Filter) => void;
  opsi: ReturnType<typeof opsiFilter>;
  /** Kata kunci pencarian unit (kotak cari di top bar & halaman Detail Unit). */
  cari: string;
  setCari: (s: string) => void;
}

const Ctx = createContext<Nilai | null>(null);

export function DataProvider({ data, cari, setCari, children }: { data: DataDashboard | null; cari: string; setCari: (s: string) => void; children: ReactNode }) {
  const [filter, setFilter] = useState<Filter>(FILTER_KOSONG);
  const nilai = useMemo<Nilai>(() => {
    const semua = data?.units ?? [];
    return { data, units: terapkanFilter(semua, filter), filter, setFilter, opsi: opsiFilter(semua), cari, setCari };
  }, [data, filter, cari, setCari]);
  return <Ctx.Provider value={nilai}>{children}</Ctx.Provider>;
}

export function useData() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useData harus dipakai di dalam DataProvider');
  return v;
}
