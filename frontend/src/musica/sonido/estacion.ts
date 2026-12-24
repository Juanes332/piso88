import type { IdEstacion } from '../catalogo';
import { crearInstrumentos } from './instrumentos';
import { encender } from './mesa';
import { partituras } from './partituras';

/** Segundos que se componen por adelantado, para no cortarse con la pestaña en segundo plano. */
const ADELANTO = 2.6;

/** Toca la estación hasta que se llame a lo que devuelve. Null si no hay sonido. */
export function tocarEstacion(id: IdEstacion): (() => void) | null {
  const mesa = encender();
  if (!mesa) return null;
  const { ac, general } = mesa;
  const escenario = new GainNode(ac);
  escenario.connect(general);
  const instrumentos = crearInstrumentos(ac, escenario);
  const partitura = partituras[id];
  let paso = 0;
  let proxima = 0;
  const componer = () => {
    if (proxima < ac.currentTime) proxima = ac.currentTime + 0.08;
    while (proxima < ac.currentTime + ADELANTO) proxima += partitura(paso++, proxima, instrumentos);
  };
  componer();
  const reloj = setInterval(componer, 400);
  return () => {
    clearInterval(reloj);
    escenario.gain.setTargetAtTime(0, ac.currentTime, 0.15);
    setTimeout(() => escenario.disconnect(), 1200);
  };
}
