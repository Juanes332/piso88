import { avisar } from '@/compartido/avisos';
import { SIN_SONIDO } from './ambiente';
import { crearEstado, useEstado } from './estado';
import { encender } from './sonido/mesa';

export const compases = ['4', '3', '2', '6'] as const;
export type Compas = (typeof compases)[number];
const estado = crearEstado<{ activo: boolean; pulsos: number; compas: Compas }>({
  activo: false,
  pulsos: 90,
  compas: '4',
});
let parar: (() => void) | null = null;

export const useMetronomo = () => useEstado(estado, (e) => e);
export const ponerPulsos = (pulsos: number) => estado.poner({ ...estado.leer(), pulsos });
export const ponerCompas = (compas: Compas) => estado.poner({ ...estado.leer(), compas });

function marcar(): (() => void) | null {
  const mesa = encender();
  if (!mesa) return null;
  const { ac, general } = mesa;
  let pulso = 0;
  let proximo = ac.currentTime + 0.1;
  const adelantar = () => {
    while (proximo < ac.currentTime + 0.3) {
      const { pulsos, compas } = estado.leer();
      const o = new OscillatorNode(ac, { frequency: pulso++ % Number(compas) === 0 ? 1500 : 950 });
      const g = new GainNode(ac);
      g.gain.setValueAtTime(0.5, proximo);
      g.gain.exponentialRampToValueAtTime(0.001, proximo + 0.05);
      o.connect(g).connect(general);
      o.start(proximo);
      o.stop(proximo + 0.06);
      proximo += 60 / pulsos;
    }
  };
  adelantar();
  const reloj = setInterval(adelantar, 90);
  return () => clearInterval(reloj);
}
export function alternarMetronomo() {
  if (parar) {
    parar();
    parar = null;
  } else {
    parar = marcar();
    if (!parar) avisar(SIN_SONIDO);
  }
  estado.poner({ ...estado.leer(), activo: parar !== null });
}
