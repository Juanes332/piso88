import { useSyncExternalStore } from 'react';

export interface Aviso {
  readonly texto: string;
  readonly deshacer?: () => void;
}
let actual: Aviso | null = null;
let reloj: ReturnType<typeof setTimeout> | undefined;
const oyentes = new Set<() => void>();
const poner = (a: Aviso | null) => {
  actual = a;
  oyentes.forEach((f) => f());
};

/** Muestra un aviso breve. Uno nuevo reemplaza al anterior. */
export function avisar(texto: string, deshacer?: () => void) {
  clearTimeout(reloj);
  poner({ texto, deshacer });
  reloj = setTimeout(() => poner(null), 5000);
}
export const cerrarAviso = () => {
  clearTimeout(reloj);
  poner(null);
};
export const useAviso = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => void oyentes.delete(f);
    },
    () => actual,
  );
