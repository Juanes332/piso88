import { useEffect, useRef } from 'react';
import {
  ajustar,
  crearEscena,
  type Escena as EscenaViva,
  type Mundo,
  pintar,
  pintarFondo,
  type TipoEscena,
  tocar,
} from './escenas.js';

const quiereCalma = matchMedia('(prefers-reduced-motion:reduce)');
/** Repite el dibujo a ritmo de pixel art, o casi quieto si la persona prefiere menos movimiento. */
function animar(dibujar: (quieta: boolean) => void, cada: number) {
  const quieta = quiereCalma.matches;
  dibujar(quieta);
  const reloj = setInterval(() => dibujar(quieta), quieta ? 1200 : cada);
  return () => clearInterval(reloj);
}

interface Props {
  tipo: TipoEscena;
  mundo?: Partial<Mundo>;
  id?: string;
  onTocadiscos?: () => void;
}
/** Canvas que llena a su contenedor, que debe tener posición y tamaño. */
export function Escena({ tipo, mundo, id, onTocadiscos }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const viva = useRef<EscenaViva | null>(null);
  useEffect(() => {
    if (mundo) ajustar(mundo);
  });
  useEffect(() => {
    if (!lienzo.current) return;
    const e = crearEscena(lienzo.current, tipo);
    viva.current = e;
    return animar((quieta) => pintar(e, quieta), 90);
  }, [tipo]);
  return (
    <canvas
      ref={lienzo}
      id={id}
      aria-hidden="true"
      style={{ position: 'absolute', left: 0, top: 0 }}
      onClick={(ev) => {
        const { offsetX, offsetY } = ev.nativeEvent;
        if (viva.current && tocar(viva.current, offsetX, offsetY) === 'tocadiscos') onTocadiscos?.();
      }}
    />
  );
}

/** Ciudad tenue detrás de todas las secciones. */
export function Fondo() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = lienzo.current;
    return cv ? animar(() => pintarFondo(cv), 110) : undefined;
  }, []);
  return <canvas ref={lienzo} id="bgc" aria-hidden="true" />;
}
