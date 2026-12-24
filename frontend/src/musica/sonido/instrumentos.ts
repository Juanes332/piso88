import { filtro } from './mesa';

export interface Instrumentos {
  /** `ataque` es lo que tarda en llegar al volumen y `corte`, la frecuencia desde la que se apaga el brillo. */
  tono(
    frecuencia: number,
    cuando: number,
    dura: number,
    onda: OscillatorType,
    volumen: number,
    ataque?: number,
    corte?: number,
  ): void;
  golpe(cuando: number, que: 'bombo' | 'caja' | 'platillo'): void;
}

/** Ruido que se apaga con la curva `caida`. */
export function chasquido(ac: AudioContext, muestras: number, caida: number) {
  const buffer = ac.createBuffer(1, muestras, ac.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < muestras; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / muestras) ** caida;
  return new AudioBufferSourceNode(ac, { buffer });
}

export function crearInstrumentos(ac: AudioContext, salida: AudioNode): Instrumentos {
  return {
    tono(frequency, t, dura, type, volumen, ataque = 0.02, corte = 2200) {
      const o = new OscillatorNode(ac, { type, frequency });
      const g = new GainNode(ac);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(volumen, t + ataque);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dura);
      o.connect(filtro(ac, 'lowpass', corte))
        .connect(g)
        .connect(salida);
      o.start(t);
      o.stop(t + dura + 0.05);
    },
    golpe(t, que) {
      const g = new GainNode(ac);
      g.connect(salida);
      if (que === 'bombo') {
        const o = new OscillatorNode(ac);
        o.frequency.setValueAtTime(120, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        o.connect(g);
        o.start(t);
        o.stop(t + 0.3);
        return;
      }
      const caja = que === 'caja';
      g.gain.value = caja ? 0.13 : 0.035;
      const s = chasquido(ac, Math.floor(ac.sampleRate * 0.12), 3);
      s.connect(caja ? filtro(ac, 'bandpass', 1700) : filtro(ac, 'highpass', 7000)).connect(g);
      s.start(t);
    },
  };
}
