import { crearEstado, useEstado } from '@/musica/estado';
import { useInstante } from '@/musica/tiempo';
import {
  despegar,
  type Enfoque,
  enfoqueNuevo,
  esquemaEnfoque,
  minutosHechos,
  pausar,
  recorrido,
  restante,
  siguienteTramo,
  vencio,
} from './dominio';

/** Cambia con la persona: los minutos de una no deben acabar en la cuenta de otra. */
let clave = 'piso88-enfoque';
/** Null si no hay nada guardado o el navegador no deja leerlo. */
function leerGuardado(): Enfoque | null {
  try {
    const r = esquemaEnfoque.safeParse(JSON.parse(localStorage.getItem(clave) ?? 'null'));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
const estado = crearEstado<Enfoque>(leerGuardado() ?? enfoqueNuevo());
// Lo que se hace en una pestaña se ve en las demás.
addEventListener('storage', (e) => {
  if (e.key === clave) estado.poner(leerGuardado() ?? enfoqueNuevo());
});
/** Recupera el enfoque de esta persona en este navegador. */
export function abrirEnfoque(persona: string) {
  const suya = `piso88-enfoque:${persona}`;
  if (suya === clave) return;
  clave = suya;
  estado.poner(leerGuardado() ?? enfoqueNuevo());
}
function guardar(e: Enfoque) {
  estado.poner(e);
  try {
    localStorage.setItem(clave, JSON.stringify(e));
  } catch {
    // Sin almacenamiento, el temporizador dura lo que dure la página.
  }
}

export const useEnfoque = () => useEstado(estado, (e) => e);
const medir = (e: Enfoque, ahora: number) => ({ ruta: recorrido(e, ahora), enRuta: e.fin > 0 });
/** Avance para las escenas, tal como lo espera `ajustar`. */
export const leerAvance = () => medir(estado.leer(), Date.now());
/** Avance vivo del temporizador: `ruta` va de 0 a 1 y `queda`, en segundos. */
export function useAvance() {
  const e = useEnfoque();
  const ahora = useInstante(e.fin > 0);
  return { ...medir(e, ahora), queda: restante(e, ahora) };
}

export function alternarEnfoque() {
  const e = estado.leer();
  guardar(e.fin ? pausar(e, Date.now()) : despegar(e, Date.now()));
}
/** Cambiar la duración empieza de cero. */
export const elegirDuracion = (dur: number) => guardar(enfoqueNuevo(dur, estado.leer().tarea));
export const elegirTarea = (tarea: string) => guardar({ ...estado.leer(), tarea });
/** Lo deja todo como al principio y devuelve los minutos hechos. */
export function terminar(): number {
  const e = estado.leer();
  const minutos = minutosHechos(e, Date.now());
  guardar(enfoqueNuevo(e.dur, e.tarea));
  return minutos;
}

const enExclusiva = (f: () => void) =>
  // Los candados solo existen en https y en localhost.
  'locks' in navigator ? navigator.locks.request(clave, f) : Promise.resolve(f());
/** Si el tramo ya venció, pasa al siguiente y avisa con el que terminó, una vez entre todas las pestañas. */
export function comprobarFin(alTerminar: (tramo: Enfoque) => void) {
  const e = estado.leer();
  if (!vencio(e, Date.now())) return;
  void enExclusiva(() => {
    const guardado = leerGuardado() ?? estado.leer();
    if (guardado.fin !== e.fin) return estado.poner(guardado);
    guardar(siguienteTramo(e));
    alTerminar(e);
  });
}
