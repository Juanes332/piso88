import { useSyncExternalStore } from 'react';

/** Segundos como m:ss. */
export const minutero = (s: number) =>
  Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';

let ahora = Date.now();
let reloj: ReturnType<typeof setInterval> | undefined;
const oyentes = new Set<() => void>();
const avanzar = () => {
  ahora = Date.now();
  oyentes.forEach((f) => f());
};
const suscribir = (f: () => void) => {
  oyentes.add(f);
  ahora = Date.now();
  reloj ??= setInterval(avanzar, 500);
  return () => {
    oyentes.delete(f);
    if (oyentes.size) return;
    clearInterval(reloj);
    reloj = undefined;
  };
};
const sinReloj = () => () => {};
/** La hora actual, que avanza cada medio segundo mientras `activo`. */
export const useInstante = (activo: boolean) =>
  useSyncExternalStore(activo ? suscribir : sinReloj, () => (activo ? ahora : 0));
