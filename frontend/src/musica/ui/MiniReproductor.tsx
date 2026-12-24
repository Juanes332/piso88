import { Link, useLocation } from '@tanstack/react-router';
import { rotulo, useReproduccion } from '../reproductor';
import { BotonSonar, Ecualizador } from './piezas';

/** Barra flotante con lo que suena. Se oculta en Música y mientras no se ha usado. */
export function MiniReproductor() {
  const enMusica = useLocation({ select: (l) => l.pathname === '/musica' });
  const r = useReproduccion();
  if (enMusica || !r.usado) return null;
  return (
    <div id="mini" className={r.suena ? 'on' : undefined}>
      <BotonSonar />
      <Link to="/musica" search={{ parte: 'sonando' }}>
        {rotulo(r).nombre}
      </Link>
      <Ecualizador />
    </div>
  );
}
