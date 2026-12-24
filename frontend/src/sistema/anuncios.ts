import { useSyncExternalStore } from 'react';

interface Anuncio {
  readonly titulo: string;
  readonly texto: string;
}
const DURA = 3600;
const PAUSA = 320;
let cola: readonly Anuncio[] = [];
let visible = false;
let reloj: ReturnType<typeof setTimeout> | undefined;
let foto: { anuncio: Anuncio | undefined; visible: boolean } = { anuncio: undefined, visible };
const oyentes = new Set<() => void>();
const publicar = () => {
  foto = { anuncio: cola[0] ?? foto.anuncio, visible };
  oyentes.forEach((f) => f());
};
function mostrar() {
  visible = cola.length > 0;
  publicar();
  if (visible) reloj = setTimeout(descartar, DURA);
}
/** Quita el anuncio visible y, tras una pausa, muestra el siguiente. */
export function descartar() {
  if (!visible) return;
  clearTimeout(reloj);
  visible = false;
  cola = cola.slice(1);
  publicar();
  reloj = setTimeout(mostrar, PAUSA);
}
/** Los anuncios esperan su turno: nunca se tapan entre sí. */
export function anunciar(titulo: string, texto: string) {
  const libre = cola.length === 0 && !visible;
  cola = [...cola, { titulo, texto }];
  if (libre) {
    clearTimeout(reloj);
    mostrar();
  }
}
const oir = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};
export const useAnuncio = () => useSyncExternalStore(oir, () => foto);
