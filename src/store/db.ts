// Simpan data hasil impor di IndexedDB browser agar tetap ada setelah dashboard ditutup.
import { VERSI_SKEMA, type DataDashboard } from '../model/types';

const NAMA_DB = 'dashboard-kendaraan';
const STORE = 'data';
const KUNCI = 'aktif';

function buka(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(NAMA_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function jalankan<T>(mode: IDBTransactionMode, aksi: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await buka();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = aksi(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const simpanData = (data: DataDashboard) => jalankan('readwrite', (s) => s.put(data, KUNCI)).then(() => undefined);
/** Memuat data tersimpan. `usang` = ada data dari versi aplikasi lama yang formatnya berbeda. */
export async function muatData(): Promise<{ data: DataDashboard | null; usang: boolean }> {
  const d = await jalankan<DataDashboard | undefined>('readonly', (s) => s.get(KUNCI));
  if (!d) return { data: null, usang: false };
  if (d.versiSkema !== VERSI_SKEMA) return { data: null, usang: true };
  return { data: d, usang: false };
}
export const hapusData = () => jalankan('readwrite', (s) => s.delete(KUNCI)).then(() => undefined);
