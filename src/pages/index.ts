import type { ComponentType } from 'react';
import RingkasanArmada from './RingkasanArmada';
import BiayaSewa from './BiayaSewa';
import KontrakBerakhir from './KontrakBerakhir';
import ProgresPengadaan from './ProgresPengadaan';
import DetailUnit from './DetailUnit';
import type { NamaIkon } from '../components/Ikon';

export interface Halaman {
  id: string;
  judul: string;
  komponen: ComponentType;
  ikon: NamaIkon;
}

export const HALAMAN: Halaman[] = [
  { id: 'ringkasan', judul: 'Ringkasan Armada', komponen: RingkasanArmada, ikon: 'ringkasan' },
  { id: 'biaya', judul: 'Biaya Sewa', komponen: BiayaSewa, ikon: 'biaya' },
  { id: 'kontrak', judul: 'Jadwal Kontrak Berakhir', komponen: KontrakBerakhir, ikon: 'kontrak' },
  { id: 'pengadaan', judul: 'Progres Pengadaan', komponen: ProgresPengadaan, ikon: 'pengadaan' },
  { id: 'unit', judul: 'Detail Unit', komponen: DetailUnit, ikon: 'unit' },
];
