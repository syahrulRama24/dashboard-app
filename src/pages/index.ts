import type { ComponentType } from 'react';
import RingkasanArmada from './RingkasanArmada';
import BiayaSewa from './BiayaSewa';
import KontrakBerakhir from './KontrakBerakhir';
import ProgresPengadaan from './ProgresPengadaan';
import DetailUnit from './DetailUnit';

export interface Halaman {
  id: string;
  judul: string;
  komponen: ComponentType;
}

export const HALAMAN: Halaman[] = [
  { id: 'ringkasan', judul: 'Ringkasan Armada', komponen: RingkasanArmada },
  { id: 'biaya', judul: 'Biaya Sewa', komponen: BiayaSewa },
  { id: 'kontrak', judul: 'Jadwal Kontrak Berakhir', komponen: KontrakBerakhir },
  { id: 'pengadaan', judul: 'Progres Pengadaan', komponen: ProgresPengadaan },
  { id: 'unit', judul: 'Detail Unit', komponen: DetailUnit },
];
