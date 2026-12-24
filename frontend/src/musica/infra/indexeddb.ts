import type { AbrirPistas, Pista } from '../puertos';

const CAJON = 'pistas';
const abrir = (persona: string) =>
  new Promise<IDBDatabase>((si, no) => {
    const p = indexedDB.open(`piso88-audio-${persona}`, 1);
    p.onupgradeneeded = () => p.result.createObjectStore(CAJON, { keyPath: 'id' });
    p.onsuccess = () => si(p.result);
    p.onerror = () => no(p.error);
  });

async function pedir<T>(
  bd: IDBDatabase,
  modo: IDBTransactionMode,
  hacer: (cajon: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((si, no) => {
    const t = bd.transaction(CAJON, modo);
    const p = hacer(t.objectStore(CAJON));
    // Se espera a la transacción: sin espacio, la petición acierta y la transacción falla.
    t.oncomplete = () => si(p.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}

/** Las canciones se quedan en este navegador, cada persona con las suyas. */
export const pistasIndexedDB: AbrirPistas = (persona) => {
  let base: Promise<IDBDatabase> | undefined;
  const cajon = async () => {
    base ??= abrir(persona);
    try {
      return await base;
    } catch (e) {
      base = undefined;
      throw e;
    }
  };
  return {
    listar: async () => pedir<Pista[]>(await cajon(), 'readonly', (c) => c.getAll()),
    guardar: async (pista) => void (await pedir(await cajon(), 'readwrite', (c) => c.put(pista))),
    quitar: async (id) => pedir(await cajon(), 'readwrite', (c) => c.delete(id)),
  };
};
