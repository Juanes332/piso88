import { crearEstado, useEstado } from './estado';

/** Cuándo empezó la sesión en curso, o 0. Sigue contando al cambiar de sección. */
const inicio = crearEstado(0);
export const useInicioDePractica = () => useEstado(inicio, (i) => i);
export const empezarPractica = () => inicio.poner(Date.now());
/** Cierra la sesión y devuelve sus minutos, uno como mínimo. */
export function terminarPractica(): number {
  const minutos = Math.max(1, Math.round((Date.now() - inicio.leer()) / 60_000));
  inicio.poner(0);
  return minutos;
}
