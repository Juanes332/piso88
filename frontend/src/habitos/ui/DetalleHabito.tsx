import { useState } from 'react';
import { hoy, diasDelMes, formatoDia, huecosDelMes, type Mes, mesDe, moverMes } from '@/compartido/fechas';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { usePiso } from '@/piso/consultas';
import { type Habito, tocaEl } from '../dominio';
import { cumplido, mejorRacha, racha, totalCumplido } from '../reglas';
import { conColor, Mascota } from './Mascota';
import { useMarcarHabito } from './useMarcarHabito';

/** Diálogo con la historia de un hábito, mes a mes. */
export function DetalleHabito({ id }: { id: string }) {
  const { piso } = usePiso();
  const [mes, setMes] = useState(() => mesDe(hoy()));
  const h = piso.buscar('hab', id);
  if (!h) return null;
  const cifras = [
    ['racha', racha(piso, h)],
    ['mejor racha', mejorRacha(piso, h)],
    ['en total', totalCumplido(piso, h)],
  ] as const;
  return (
    <Dialogo titulo={h.n}>
      <div className="stackg detalle-habito" style={conColor(h)}>
        <div className="pet">
          <Mascota habito={h} />
        </div>
        <div className="kp">
          {cifras.map(([nombre, n]) => (
            <div key={nombre}>
              <b className="num">{n}</b>
              {nombre}
            </div>
          ))}
        </div>
        <div className="row sp">
          <button
            type="button"
            className="b2"
            aria-label="Mes anterior"
            onClick={() => setMes(moverMes(mes, -1))}
          >
            ‹
          </button>
          <b aria-live="polite">{formatoDia(`${mes}-01`, { month: 'long', year: 'numeric' })}</b>
          <button
            type="button"
            className="b2"
            aria-label="Mes siguiente"
            onClick={() => setMes(moverMes(mes, 1))}
          >
            ›
          </button>
        </div>
        <Calendario habito={h} mes={mes} />
      </div>
    </Dialogo>
  );
}

function Calendario({ habito: h, mes }: { habito: Habito; mes: Mes }) {
  const { piso } = usePiso();
  const marcar = useMarcarHabito();
  const dias = diasDelMes(mes).map((d) => ({ d, hecho: cumplido(piso, h, d) }));
  const cuentan = dias.filter(({ d, hecho }) => d <= hoy() && (hecho || tocaEl(h, d)));
  const hechos = cuentan.filter(({ hecho }) => hecho).length;
  return (
    <>
      <div className="dz">
        {Array.from({ length: huecosDelMes(mes) }, (_, i) => (
          <i key={i} />
        ))}
        {dias.map(({ d, hecho }) => (
          <button
            key={d}
            type="button"
            className={hecho ? 'y' : undefined}
            aria-pressed={hecho}
            aria-label={formatoDia(d, { day: 'numeric', month: 'long' })}
            disabled={d > hoy()}
            onClick={() => marcar(h, d, hecho ? 0 : h.g)}
          >
            {+d.slice(8)}
          </button>
        ))}
      </div>
      <p className="mut sm">
        {cuentan.length > 0 &&
          `${hechos} de ${cuentan.length} días, ${Math.round((hechos / cuentan.length) * 100)} %. `}
        Toca un día para corregirlo.
      </p>
    </>
  );
}
