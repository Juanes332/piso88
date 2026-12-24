import { Foto } from '@/compartido/ui/Foto';
import type { Libro } from '../dominio';
import { lomoDe } from './colores';

export const Portada = ({ libro, onAbrir }: { libro: Libro; onAbrir: () => void }) => (
  <button
    type="button"
    className="bk"
    aria-label={libro.t}
    style={{ background: lomoDe(libro.c) }}
    onClick={onAbrir}
  >
    {libro.ph ? (
      <Foto id={libro.ph} />
    ) : (
      <>
        <b>{libro.t}</b>
        {libro.a}
      </>
    )}
    {libro.r > 0 && libro.r < libro.p && (
      <i className="rb" style={{ height: `${14 + (libro.r / libro.p) * 80}%` }} />
    )}
  </button>
);
