import type { IdEstacion } from '../catalogo';
import type { Instrumentos } from './instrumentos';

/** Toca el paso `paso` en el instante `t` y devuelve los segundos hasta el siguiente. */
export type Partitura = (paso: number, t: number, con: Instrumentos) => number;

type Acorde = readonly [number, number, number, number];
const ciclo = <T>(xs: readonly [T, ...T[]], i: number): T => xs[i % xs.length] ?? xs[0];
const alAzar = <T>(xs: readonly [T, ...T[]]): T => ciclo(xs, Math.floor(Math.random() * xs.length));
/** De nota MIDI a hercios. */
const hz = (nota: number) => 440 * 2 ** ((nota - 69) / 12);

const LA: Acorde = [57, 60, 64, 67];
const FA: Acorde = [53, 57, 60, 64];
const DO: Acorde = [60, 64, 67, 71];
const SOL: Acorde = [55, 59, 62, 65];
const RUEDA = [LA, FA, DO, SOL] as const;
const RUEDA_ALEGRE = [DO, SOL, LA, FA] as const;
const RUEDA_NOCTURNA: readonly [Acorde, ...Acorde[]] = [
  [57, 60, 64, 71],
  [53, 57, 60, 67],
  [50, 57, 60, 65],
  [52, 55, 59, 62],
];
const GRAVES = [69, 72, 74, 76, 79] as const;
const PENTATONICA = [...GRAVES, 81, 84] as const;

export const partituras: Record<IdEstacion, Partitura> = {
  lenta(paso, t, { tono }) {
    if (paso % 8 === 0)
      for (const n of ciclo(RUEDA, paso / 8)) {
        tono(hz(n), t, 9, 'triangle', 0.075, 2.5, 900);
        tono(hz(n) * 1.004, t, 9, 'sine', 0.05, 3);
      }
    if (paso % 3 === 1 && Math.random() < 0.45) tono(hz(alAzar(PENTATONICA)), t, 3, 'sine', 0.045, 0.05);
    return 0.9;
  },
  neon(paso, t, { tono, golpe }) {
    const b = paso % 16;
    const acorde = ciclo(RUEDA_NOCTURNA, Math.floor(paso / 16));
    if (b === 0) {
      for (const n of acorde) {
        tono(hz(n - 12), t, 5.4, 'sawtooth', 0.03, 1.2, 520);
        tono(hz(n - 12) * 1.006, t, 5.4, 'sawtooth', 0.03, 1.4, 480);
      }
      tono(hz(acorde[0] - 24), t, 4.6, 'sine', 0.2, 0.05);
      golpe(t, 'bombo');
    }
    if (b % 2 === 0) {
      const arpegio = [acorde[0], acorde[2], acorde[3], acorde[1]] as const;
      tono(hz(ciclo(arpegio, b / 2) + 12), t, 0.9, 'triangle', 0.05, 0.01, 1500);
    }
    if (b === 8) golpe(t, 'caja');
    return 0.33;
  },
  coral(paso, t, { tono }) {
    if (paso % 16 === 0) tono(hz(ciclo(RUEDA, paso / 16)[0] - 12), t, 7, 'sine', 0.12, 1);
    if (Math.random() < 0.5) {
      const f = hz(alAzar(PENTATONICA) + (Math.random() < 0.3 ? 12 : 0));
      tono(f, t, 2.8, 'sine', 0.09, 0.006, 5000);
      tono(f * 2.76, t, 0.9, 'sine', 0.02, 0.004, 7000);
    }
    return 0.42;
  },
  faro(paso, t, { tono, golpe }) {
    const b = paso % 16;
    const acorde = ciclo(RUEDA, Math.floor(paso / 16));
    if (b === 0 || b === 10)
      acorde.forEach((n, i) => tono(hz(n), t + i * 0.012, b ? 1.2 : 1.9, 'triangle', 0.07, 0.015, 1100));
    if (b === 0 || b === 7) tono(hz(acorde[0] - 24), t, 0.8, 'sine', 0.22, 0.01);
    if (b === 0 || b === 8 || b === 11) golpe(t, 'bombo');
    if (b === 4 || b === 12) golpe(t, 'caja');
    // El platillo a contratiempo llega un poco tarde, y eso le da el balanceo.
    if (b % 2 === 0) golpe(t + (b % 4 === 2 ? 0.03 : 0), 'platillo');
    if (b % 4 === 2 && Math.random() < 0.4) tono(hz(alAzar(GRAVES)), t, 0.9, 'sine', 0.06, 0.01);
    return 0.2;
  },
  sol(paso, t, { tono, golpe }) {
    const b = paso % 8;
    const [i, iii, v, vii] = ciclo(RUEDA_ALEGRE, Math.floor(paso / 8));
    if (b === 0) tono(hz(i - 12), t, 1.4, 'triangle', 0.16, 0.01);
    const punteo = [i, v, iii, vii, v, iii, vii, v] as const;
    tono(hz(ciclo(punteo, b) + 12), t, 0.7, 'triangle', 0.1, 0.004, 2600);
    if (b === 4) golpe(t, 'platillo');
    return 0.24;
  },
};
