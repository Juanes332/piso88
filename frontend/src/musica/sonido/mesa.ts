/** La salida de audio del piso. Todo lo que suena pasa por `general`. */
export interface Mesa {
  readonly ac: AudioContext;
  readonly general: GainNode;
}
let mesa: Mesa | null = null;
let volumen = 0.7;

/** Enciende el sonido. El navegador solo lo permite tras un gesto. Null si no hay Web Audio. */
export function encender(): Mesa | null {
  if (typeof AudioContext === 'undefined') return null;
  if (!mesa) {
    const ac = new AudioContext();
    const general = new GainNode(ac, { gain: volumen });
    general.connect(ac.destination);
    mesa = { ac, general };
  }
  if (mesa.ac.state !== 'running') mesa.ac.resume().catch(() => {});
  return mesa;
}
/** De 0 a 1. */
export function subirVolumen(v: number) {
  volumen = v;
  mesa?.general.gain.setTargetAtTime(v, mesa.ac.currentTime, 0.05);
}

export const filtro = (ac: AudioContext, type: BiquadFilterType, frequency: number, Q = 0.7) =>
  new BiquadFilterNode(ac, { type, frequency, Q });

/** Tres notas que suben. Solo suena si ya se había encendido el sonido. */
export function campanilla() {
  if (!mesa) return;
  const { ac, general } = mesa;
  [523, 659, 784].forEach((frequency, i) => {
    const t = ac.currentTime + i * 0.25;
    const o = new OscillatorNode(ac, { frequency });
    const g = new GainNode(ac);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    o.connect(g).connect(general);
    o.start(t);
    o.stop(t + 1);
  });
}
