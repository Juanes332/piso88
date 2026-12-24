import { aFecha, decimal, type Dia, formatoDia, lunesDe, semanaDe, sumar } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Pasos } from '@/compartido/ui/piezas';
import { useCambiar, usePiso } from '@/piso/consultas';
import { type Entrada, entradasDe, esTarea, hechaEn, HORAS_DESPIERTAS, horasLibres } from '../dominio';
import { DialogoCierre } from './DialogoCierre';
import { idCierre } from './cierre';
import { EditorEntrada } from './EditorEntrada';
import { Tirador } from './Tirador';
import { type Agarrar, useArrastre } from './useArrastre';

const corto = (d: Dia) => formatoDia(d, { day: 'numeric', month: 'short' });

interface Props {
  lunes: Dia;
  hoy: Dia;
  onSemana: (lunes: Dia) => void;
}
export function VistaSemana({ lunes, hoy, onSemana }: Props) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const cambiar = useCambiar();
  const agarrar = useArrastre((id, dia) => {
    const entrada = piso.buscar('item', id);
    if (entrada && entrada.d !== dia)
      cambiar({ [id]: { d: dia } }, `Movido al ${formatoDia(dia, { weekday: 'long' }).toLowerCase()}`);
  });
  const dias = semanaDe(lunes);
  const libres = dias.reduce((n, d) => n + horasLibres(piso.item, d), 0);
  const cierre = piso.buscar('cierre', idCierre(lunes));
  return (
    <div id="sw" className="stackg">
      <div className="row wrap sp">
        <div>
          <h1>{lunes === lunesDe(hoy) ? 'Esta semana' : `${corto(lunes)} a ${corto(sumar(lunes, 6))}`}</h1>
          <p className="mut bajada">
            Te quedan {decimal(libres)} horas para ti de {HORAS_DESPIERTAS * 7} despiertas.
          </p>
        </div>
        <Pasos
          de="Semana"
          onMover={(n) => onSemana(sumar(lunes, 7 * n))}
          onHoy={() => onSemana(lunesDe(hoy))}
        />
      </div>
      <div id="days">
        {dias.map((d) => (
          <ColumnaDia key={d} dia={d} esHoy={d === hoy} entradas={piso.item} onAgarrar={agarrar} />
        ))}
      </div>
      <p className="sm mut">
        Arrastra desde los puntos para mover algo de día. Se cuentan {HORAS_DESPIERTAS} horas despiertas por
        día.
      </p>
      <section className="card row wrap cierre">
        <div className="g stackg">
          <h2>Cierre de la semana</h2>
          <p>
            {cierre
              ? `Cerrada. ${cierre.foco && `Foco: ${cierre.foco}`}`
              : 'Qué salió bien, qué puede esperar y qué sigue. Unos diez minutos.'}
          </p>
        </div>
        <button type="button" className="b" onClick={() => abrir(<DialogoCierre lunes={lunes} />)}>
          Cerrar la semana
        </button>
      </section>
    </div>
  );
}

function ColumnaDia({
  dia,
  esHoy,
  entradas,
  onAgarrar,
}: {
  dia: Dia;
  esHoy: boolean;
  entradas: readonly Entrada[];
  onAgarrar: Agarrar;
}) {
  const { abrir } = useDialogos();
  const libres = horasLibres(entradas, dia);
  return (
    <div className={`day${esHoy ? ' now' : ''}`} data-zona={dia}>
      <header>
        <h3>
          {formatoDia(dia, { weekday: 'short' }).replace('.', '')} {aFecha(dia).getDate()}
        </h3>
        <button
          type="button"
          aria-label={`Añadir el ${corto(dia)}`}
          onClick={() => abrir(<EditorEntrada inicial={{ d: dia }} />)}
        >
          +
        </button>
      </header>
      {entradasDe(entradas, dia).map((e) => (
        <div key={e.id} className={`ch ${e.mio ? 'mio' : e.type}${hechaEn(e, dia) ? ' ok' : ''}`}>
          <button type="button" onClick={() => abrir(<EditorEntrada id={e.id} />)}>
            {e.h && <b>{e.h} </b>}
            {e.t}
          </button>
          {(esTarea(e) || !e.rep) && <Tirador entrada={e} onAgarrar={onAgarrar} />}
        </div>
      ))}
      <div className="free" title="Tiempo libre">
        <i style={{ width: `${(libres / HORAS_DESPIERTAS) * 100}%` }} />
      </div>
      <span className="sm">{decimal(libres)} h libres</span>
    </div>
  );
}
