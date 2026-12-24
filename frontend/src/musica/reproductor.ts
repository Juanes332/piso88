import { avisar } from '@/compartido/avisos';
import { nuevoId } from '@/registros/dominio';
import { SIN_SONIDO } from './ambiente';
import { estaciones, type IdEstacion, idsEstacion } from './catalogo';
import { crearEstado, useEstado } from './estado';
import type { Pista, Pistas, AbrirPistas } from './puertos';
import { tocarEstacion } from './sonido/estacion';
import { subirVolumen } from './sonido/mesa';

export type Fuente =
  { readonly de: 'estacion'; readonly id: IdEstacion } | { readonly de: 'pista'; readonly id: string };
interface Reproduccion {
  readonly fuente: Fuente;
  readonly suena: boolean;
  /** Ya sonó algo desde que se abrió la página. */
  readonly usado: boolean;
  readonly azar: boolean;
  /** De 0 a 100. */
  readonly volumen: number;
  readonly pistas: readonly Pista[];
}
/** Lo que suena ahora. Vive fuera de React para seguir al cambiar de sección. */
const estado = crearEstado<Reproduccion>({
  fuente: { de: 'estacion', id: 'neon' },
  suena: false,
  usado: false,
  azar: false,
  volumen: 70,
  pistas: [],
});
/** Segundos de la pista subida que suena. */
const avance = crearEstado({ va: 0, dura: 0 });
const poner = (parche: Partial<Reproduccion>) => estado.poner({ ...estado.leer(), ...parche });

export const useReproduccion = () => useEstado(estado, (e) => e);
export const useSuena = (): boolean => useEstado(estado, (e) => e.suena);
export const useAvancePista = () => useEstado(avance, (a) => a);

export function rotulo({ fuente, pistas }: Reproduccion): { nombre: string; detalle: string } {
  if (fuente.de === 'estacion') return estaciones[fuente.id];
  return { nombre: pistas.find((p) => p.id === fuente.id)?.nombre ?? 'Pista', detalle: 'Tu música' };
}

let pararEstacion: (() => void) | null = null;
let audio: HTMLAudioElement | null = null;
let cargada = '';
/** Distingue la última orden: una pista que tarda en arrancar no pisa lo que se pidió después. */
let turno = 0;

function altavoz() {
  if (audio) return audio;
  const nuevo = new Audio();
  const medir = () => avance.poner({ va: nuevo.currentTime, dura: nuevo.duration || 0 });
  nuevo.addEventListener('timeupdate', medir);
  nuevo.addEventListener('loadedmetadata', medir);
  nuevo.addEventListener('ended', () => saltar(1));
  return (audio = nuevo);
}
function callar() {
  turno++;
  pararEstacion?.();
  pararEstacion = null;
  audio?.pause();
}
function sonarPista(pista: Pista) {
  const a = altavoz();
  if (cargada !== pista.id) {
    URL.revokeObjectURL(a.src);
    a.src = URL.createObjectURL(pista.audio);
    cargada = pista.id;
  }
  a.volume = estado.leer().volumen / 100;
  const mio = turno;
  a.play().then(
    () => {
      if (mio === turno) poner({ suena: true, usado: true });
    },
    () => {
      if (mio !== turno) return;
      poner({ suena: false });
      avisar('No se pudo reproducir ese archivo');
    },
  );
}
function anunciar() {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: rotulo(estado.leer()).nombre,
    artist: 'Piso 88',
  });
  navigator.mediaSession.setActionHandler('play', reproducir);
  navigator.mediaSession.setActionHandler('pause', pausar);
  navigator.mediaSession.setActionHandler('nexttrack', () => saltar(1));
  navigator.mediaSession.setActionHandler('previoustrack', () => saltar(-1));
}

function reproducir() {
  const { fuente, pistas } = estado.leer();
  callar();
  if (fuente.de === 'estacion') {
    pararEstacion = tocarEstacion(fuente.id);
    if (!pararEstacion) return avisar(SIN_SONIDO);
    poner({ suena: true, usado: true });
  } else {
    const pista = pistas.find((p) => p.id === fuente.id);
    if (!pista) return poner({ suena: false });
    sonarPista(pista);
  }
  anunciar();
}
function pausar() {
  callar();
  poner({ suena: false });
}
export const alternar = (): void => (estado.leer().suena ? pausar() : reproducir());
export function elegir(fuente: Fuente) {
  poner({ fuente });
  reproducir();
}
/** Pasa a la siguiente o a la anterior de lo mismo que suena: estaciones o canciones propias. */
export function saltar(n: 1 | -1) {
  const { fuente, azar, pistas } = estado.leer();
  const cola: readonly Fuente[] =
    fuente.de === 'estacion'
      ? idsEstacion.map((id) => ({ de: 'estacion', id }))
      : pistas.map(({ id }) => ({ de: 'pista', id }));
  const actual = cola.findIndex((f) => f.id === fuente.id);
  const otra =
    azar && cola.length > 1
      ? cola.filter((_, i) => i !== actual)[Math.floor(Math.random() * (cola.length - 1))]
      : cola[(actual + n + cola.length) % cola.length];
  if (otra) elegir(otra);
}
export const alternarAzar = () => poner({ azar: !estado.leer().azar });
/** De 0 a 100. */
export function ponerVolumen(volumen: number) {
  if (audio) audio.volume = volumen / 100;
  subirVolumen(volumen / 100);
  poner({ volumen });
}
export function irASegundo(s: number) {
  if (audio) audio.currentTime = s;
}

let guardadas: Pistas | null = null;
let dueña = '';
/** Trae las canciones subidas de esta persona. Repetirlo para la misma no hace nada. */
export function usarPistas(persona: string, abrir: AbrirPistas) {
  if (persona === dueña) return;
  dueña = persona;
  // La canción de otra cuenta no sigue sonando en esta.
  if (estado.leer().fuente.de === 'pista') {
    pausar();
    poner({ fuente: { de: 'estacion', id: 'lenta' } });
  }
  const suyas = abrir(persona);
  guardadas = suyas;
  poner({ pistas: [] });
  suyas.listar().then(
    (previas) => {
      if (guardadas === suyas) poner({ pistas: [...previas, ...estado.leer().pistas] });
    },
    // Sin acceso al almacén solo se pierde lo de otras visitas.
    (e: unknown) => console.warn('No se pudieron leer tus canciones', e),
  );
}
const esAudio = (f: File) => f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(f.name);
export async function subirPistas(archivos: readonly File[]) {
  const nuevas = archivos
    .filter(esAudio)
    .map((f): Pista => ({ id: nuevoId('a'), nombre: f.name.replace(/\.[^.]+$/, ''), audio: f }));
  if (!nuevas.length) return avisar('Eso no parece un archivo de audio');
  poner({ pistas: [...estado.leer().pistas, ...nuevas] });
  const destino = guardadas;
  const guardado = await Promise.allSettled(
    nuevas.map((p) => destino?.guardar(p) ?? Promise.reject(new Error('Sin almacén de pistas'))),
  );
  avisar(
    guardado.some((g) => g.status === 'rejected')
      ? 'Suena ahora, pero no cupo para la próxima vez'
      : 'Música añadida',
  );
}
export function quitarPista(id: string) {
  const { fuente, pistas } = estado.leer();
  if (fuente.id === id) {
    pausar();
    poner({ fuente: { de: 'estacion', id: 'lenta' } });
  }
  poner({ pistas: pistas.filter((p) => p.id !== id) });
  guardadas?.quitar(id).catch(() => avisar('No se pudo quitar de este dispositivo'));
}
