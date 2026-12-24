import { type Dia, diasDelMes, formatoDia, huecosDelMes, type Mes, moverMes } from '@/compartido/fechas';
import { Pasos, Titulo } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { entradasDe } from '../dominio';

const A_LA_VISTA = 3;
const iniciales = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;

interface Props {
  mes: Mes;
  hoy: Dia;
  onMes: (mes: Mes) => void;
  onDia: (dia: Dia) => void;
}
export function VistaMes({ mes, hoy, onMes, onDia }: Props) {
  const { piso } = usePiso();
  return (
    <section id="sm" className="card stackg">
      <div className="row sp">
        <Titulo objeto="semana">{formatoDia(`${mes}-01`, { month: 'long', year: 'numeric' })}</Titulo>
        <Pasos de="Mes" onMover={(n) => onMes(moverMes(mes, n))} />
      </div>
      <div id="mgr">
        {iniciales.map((x) => (
          <b key={x} className="sm">
            {x}
          </b>
        ))}
        {Array.from({ length: huecosDelMes(mes) }, (_, i) => (
          <i key={i} />
        ))}
        {diasDelMes(mes).map((d, i) => {
          const entradas = entradasDe(piso.item, d);
          const resto = entradas.length - A_LA_VISTA;
          return (
            <button
              key={d}
              type="button"
              className={d === hoy ? 'now' : undefined}
              aria-label={`${i + 1}, ${entradas.length} cosas`}
              onClick={() => onDia(d)}
            >
              <b>{i + 1}</b>
              {entradas.slice(0, A_LA_VISTA).map((e) => (
                <span key={e.id} className={`ch ${e.mio ? 'mio' : e.type}`}>
                  {e.t}
                </span>
              ))}
              {resto > 0 && <em>+{resto}</em>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
