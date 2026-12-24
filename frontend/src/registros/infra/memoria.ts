import { z } from 'zod';
import type { Memoria } from '../puertos';

const lotes = z.array(z.record(z.string(), z.record(z.string(), z.unknown()).nullable()));
const prefijo = (persona: string) => `piso88:pendiente:${persona}:`;
/** Cada pestaña escribe en su propia clave, para no pisar a otra. */
const pestaña = Math.random().toString(36).slice(2);

export const memoriaLocal: Memoria = {
  recoger(persona) {
    try {
      return Object.keys(localStorage)
        .filter((k) => k.startsWith(prefijo(persona)))
        .flatMap((k) => {
          const r = lotes.safeParse(JSON.parse(localStorage.getItem(k) ?? '[]'));
          localStorage.removeItem(k);
          return r.success ? r.data : [];
        });
    } catch {
      return [];
    }
  },
  recordar(persona, pendientes) {
    try {
      const clave = prefijo(persona) + pestaña;
      if (pendientes.length) localStorage.setItem(clave, JSON.stringify(pendientes));
      else localStorage.removeItem(clave);
    } catch {
      // Sin espacio o sin permiso: los cambios siguen en esta pestaña hasta guardarse.
    }
  },
};
