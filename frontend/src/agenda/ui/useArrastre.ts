import { type PointerEvent as PointerEventDeReact, useCallback, useEffect, useRef } from 'react';

export type Agarrar = (e: PointerEventDeReact<HTMLElement>, id: string) => void;

/**
 * Arrastra una tarjeta, con ratón o dedo, hasta un elemento con `data-zona`.
 * Devuelve el `onPointerDown` del tirador, que debe ser hijo directo de la tarjeta.
 */
export function useArrastre(onSoltar: (id: string, zona: string) => void): Agarrar {
  const soltar = useRef(onSoltar);
  useEffect(() => {
    soltar.current = onSoltar;
  });
  const cancelar = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelar.current?.(), []);

  return useCallback((inicio, id) => {
    const tarjeta = inicio.currentTarget.parentElement;
    if (!tarjeta || inicio.button !== 0 || cancelar.current) return;
    inicio.preventDefault();
    const fantasma = document.createElement('div');
    fantasma.id = 'ghost';
    fantasma.inert = true;
    fantasma.append(tarjeta.cloneNode(true));
    document.body.append(fantasma);

    let zona: HTMLElement | null = null;
    const mover = (x: number, y: number) => {
      fantasma.style.left = `${Math.min(x - 130, innerWidth - 155)}px`;
      fantasma.style.top = `${y - 20}px`;
      const nueva = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-zona]') ?? null;
      if (nueva !== zona) {
        zona?.classList.remove('over');
        nueva?.classList.add('over');
        zona = nueva;
      }
      if (y < 90) scrollBy(0, -12);
      if (y > innerHeight - 120) scrollBy(0, 12);
    };
    const escuchas = new AbortController();
    const terminar = () => {
      escuchas.abort();
      fantasma.remove();
      zona?.classList.remove('over');
      cancelar.current = null;
    };
    cancelar.current = terminar;
    const escuchar = (tipo: 'pointermove' | 'pointerup' | 'pointercancel', f: (e: PointerEvent) => void) =>
      addEventListener(tipo, (e) => e.pointerId === inicio.pointerId && f(e), { signal: escuchas.signal });
    escuchar('pointermove', (e) => mover(e.clientX, e.clientY));
    escuchar('pointercancel', terminar);
    escuchar('pointerup', () => {
      const destino = zona?.dataset.zona;
      terminar();
      if (destino !== undefined) soltar.current(id, destino);
    });
    mover(inicio.clientX, inicio.clientY);
  }, []);
}
