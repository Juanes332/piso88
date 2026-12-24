import type { IdAmbiente } from '../catalogo';
import { chasquido } from './instrumentos';
import { encender, filtro } from './mesa';

/** Ruido sin fin. El grave recuerda al mar y el otro, a la lluvia. */
function ruido(ac: AudioContext, grave: boolean) {
  const total = ac.sampleRate * 5;
  const buffer = ac.createBuffer(1, total, ac.sampleRate);
  const d = buffer.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < total; i++) {
    const w = Math.random() * 2 - 1;
    ultimo = (ultimo + 0.02 * w) / 1.02;
    d[i] = grave ? ultimo * 3.5 : w * 0.5;
  }
  // El final se funde con el principio para que la vuelta no se note.
  const cruce = Math.floor(ac.sampleRate * 0.1);
  for (let i = 0; i < cruce; i++)
    d[i] = ((d[i] ?? 0) * i) / cruce + (d[total - cruce + i] ?? 0) * (1 - i / cruce);
  const s = new AudioBufferSourceNode(ac, { buffer, loop: true, loopEnd: (total - cruce) / ac.sampleRate });
  s.start();
  return s;
}
function vaiven(ac: AudioContext, param: AudioParam, frequency: number, gain: number) {
  const o = new OscillatorNode(ac, { frequency });
  o.connect(new GainNode(ac, { gain })).connect(param);
  o.start();
}

type Montar = (ac: AudioContext, salida: AudioNode, seOye: () => boolean) => void;
const montajes: Record<IdAmbiente, Montar> = {
  olas(ac, salida) {
    const fondo = new GainNode(ac, { gain: 0.55 });
    vaiven(ac, fondo.gain, 0.09, 0.4);
    ruido(ac, true)
      .connect(filtro(ac, 'lowpass', 650))
      .connect(fondo)
      .connect(salida);
    const brillo = new GainNode(ac, { gain: 0.05 });
    vaiven(ac, brillo.gain, 0.09, 0.045);
    ruido(ac, false)
      .connect(filtro(ac, 'highpass', 1800))
      .connect(brillo)
      .connect(salida);
  },
  lluvia(ac, salida) {
    ruido(ac, false)
      .connect(filtro(ac, 'highpass', 900))
      .connect(filtro(ac, 'lowpass', 7500))
      .connect(new GainNode(ac, { gain: 0.32 }))
      .connect(salida);
  },
  viento(ac, salida) {
    const banda = filtro(ac, 'bandpass', 420, 1.2);
    vaiven(ac, banda.frequency, 0.07, 230);
    const nivel = new GainNode(ac, { gain: 0.9 });
    vaiven(ac, nivel.gain, 0.11, 0.35);
    ruido(ac, true).connect(banda).connect(nivel).connect(salida);
  },
  fuego(ac, salida, seOye) {
    ruido(ac, true)
      .connect(filtro(ac, 'lowpass', 300))
      .connect(new GainNode(ac, { gain: 0.4 }))
      .connect(salida);
    setInterval(() => {
      if (!seOye() || Math.random() > 0.6) return;
      const chispa = chasquido(ac, 600, 4);
      chispa.connect(new GainNode(ac, { gain: 0.15 + Math.random() * 0.5 })).connect(salida);
      chispa.start(ac.currentTime + Math.random() * 0.15);
    }, 170);
  },
  grillos(ac, salida) {
    const o = new OscillatorNode(ac, { frequency: 4300 });
    const canto = new GainNode(ac, { gain: 0 });
    vaiven(ac, canto.gain, 17, 0.5);
    const pausa = new GainNode(ac, { gain: 0.5 });
    vaiven(ac, pausa.gain, 0.8, 0.5);
    o.connect(canto)
      .connect(pausa)
      .connect(new GainNode(ac, { gain: 0.022 }))
      .connect(salida);
    o.start();
  },
};

const montados = new Map<IdAmbiente, { salida: GainNode; volumen: number }>();
/** Pone un ambiente a un volumen de 0 a 100. Devuelve false si no hay sonido. */
export function sonarAmbiente(id: IdAmbiente, volumen: number): boolean {
  if (!volumen && !montados.has(id)) return true;
  const mesa = encender();
  if (!mesa) return false;
  let a = montados.get(id);
  if (!a) {
    const nuevo = { salida: new GainNode(mesa.ac, { gain: 0 }), volumen };
    nuevo.salida.connect(mesa.general);
    montajes[id](mesa.ac, nuevo.salida, () => nuevo.volumen > 0);
    montados.set(id, nuevo);
    a = nuevo;
  }
  a.volumen = volumen;
  a.salida.gain.setTargetAtTime(volumen / 100, mesa.ac.currentTime, 0.15);
  return true;
}
