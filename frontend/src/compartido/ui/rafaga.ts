import { CO, type Particula, particula } from '@/pixel/dibujos.js';

const colores: Partial<Record<Particula, readonly string[]>> = {
  coin: ['#ffc27a', '#f0a93a'],
  page: ['#fffaf0', '#ffc98c', '#b7a6f5'],
  bub: ['#bff0f5', '#4fc4c0', '#8ed0d8'],
  note: ['#ee86b7', '#ffc27a', '#a98cf0'],
};
/** Lo que tardan en irse, en milisegundos. */
const DURA = 1250;
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const puntero = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointerdown', (e) => Object.assign(puntero, { x: e.clientX, y: e.clientY }), true);

/** Lo que flota va dentro del diálogo abierto: fuera quedaría tapado. Espera un instante por si se está cerrando. */
const flotarEncima = (e: HTMLElement, ms: number) =>
  setTimeout(() => {
    (document.querySelector('dialog[open]') ?? document.body).append(e);
    setTimeout(() => e.remove(), ms);
  });

/** Lanza píxeles desde el último toque. */
export function rafaga(tipo: Particula = 'star', n = 16) {
  if (calma.matches) return;
  const paleta = colores[tipo] ?? CO;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    const a = Math.random() * 6.283;
    const r = 50 + Math.random() * 110;
    e.className = 'pz';
    e.style.cssText = `left:${puntero.x - 7}px;top:${puntero.y - 7}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 50}px;--r:${Math.random() * 500 - 250}deg;color:${paleta[i % paleta.length]};animation-delay:${Math.random() * 90}ms`;
    e.innerHTML = particula(tipo);
    flotarEncima(e, DURA);
  }
}
/** Texto que sube desde el último toque. */
export function flotar(texto: string) {
  const e = document.createElement('b');
  e.className = 'xpf';
  e.textContent = texto;
  e.style.left = `${Math.max(8, Math.min(innerWidth - 90, puntero.x - 20))}px`;
  e.style.top = `${Math.max(60, puntero.y - 40)}px`;
  flotarEncima(e, DURA);
}
