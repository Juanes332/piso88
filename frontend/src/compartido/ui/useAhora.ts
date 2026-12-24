import { useSyncExternalStore } from 'react';
import { aDia } from '../fechas';

const MINUTO = 60_000;
const minuto = () => Math.floor(Date.now() / MINUTO);
const oir = (f: () => void) => {
  const reloj = setInterval(f, 5000);
  document.addEventListener('visibilitychange', f);
  return () => {
    clearInterval(reloj);
    document.removeEventListener('visibilitychange', f);
  };
};
/** La hora, al minuto. Quien la usa se repinta al cambiar de día. */
export const useAhora = () => new Date(useSyncExternalStore(oir, minuto) * MINUTO);
/** El día de hoy. Cambia solo si la pantalla sigue abierta a medianoche. */
export const useHoy = () => aDia(useAhora());
