import type { ReactNode } from 'react';
import { Dibujo } from '@/compartido/ui/piezas';
import { enlaceSeguro, nombreDelSitio } from '../enlaces';
import { alternar, useSuena } from '../reproductor';

const barras = [0, 1, 2, 3, 4, 5, 6];
/** Barras que se mueven cuando algo por encima lleva la clase `on`. */
export const Ecualizador = () => (
  <div className="eq" aria-hidden="true">
    {barras.map((i) => (
      <i key={i} style={{ animationDelay: `-${i * 0.37}s`, animationDuration: `${0.7 + (i % 3) * 0.23}s` }} />
    ))}
  </div>
);
export function BotonSonar({ grande }: { grande?: boolean }) {
  const suena = useSuena();
  return (
    <button
      type="button"
      className={grande ? 'pb m' : 'pb'}
      aria-label={suena ? 'Pausar' : 'Reproducir'}
      onClick={alternar}
    >
      <Dibujo de={suena ? 'pausa' : 'play'} />
    </button>
  );
}
/** El enlace, o nada si no es https. */
export function Enlace({ a }: { a: string }) {
  const seguro = enlaceSeguro(a);
  return seguro ? (
    <a className="lk" href={seguro} target="_blank" rel="noopener noreferrer">
      Abrir en {nombreDelSitio(seguro)}
    </a>
  ) : null;
}
export const Estrellas = ({ nota }: { nota: number }) => (
  <span className="str" role="img" aria-label={`${nota} de 5`}>
    {'★'.repeat(nota)}
    {'☆'.repeat(5 - nota)}
  </span>
);
/** Tarjeta con título y un botón a su derecha. */
export const Seccion = ({
  titulo,
  accion,
  children,
}: {
  titulo: string;
  accion: ReactNode;
  children: ReactNode;
}) => (
  <section className="card stackg">
    <div className="row sp wrap">
      <h2>{titulo}</h2>
      {accion}
    </div>
    {children}
  </section>
);
