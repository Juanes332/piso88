import type { Entrada } from '../dominio';
import type { Agarrar } from './useArrastre';

/** Los puntos desde los que se arrastra una tarjeta. Con teclado se mueve desde el editor. */
export const Tirador = ({ entrada, onAgarrar }: { entrada: Entrada; onAgarrar: Agarrar }) => (
  <button
    type="button"
    className="hd"
    tabIndex={-1}
    aria-label={`Arrastrar ${entrada.t}`}
    onPointerDown={(e) => onAgarrar(e, entrada.id)}
  >
    ⠿
  </button>
);
