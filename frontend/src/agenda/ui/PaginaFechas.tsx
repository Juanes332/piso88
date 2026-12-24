import { type Dia, diasEntre, formatoDia, plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Titulo, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { type Entrada, esTarea, siguiente, toca } from '../dominio';
import { EditorEntrada } from './EditorEntrada';
import { useHoy } from '@/compartido/ui/useAhora';

const proxima = (e: Entrada, hoy: Dia) =>
  e.d >= hoy ? e.d : toca('ano', e.d, hoy) ? hoy : siguiente('ano', e.d, hoy);

export function PaginaFechas() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const hoy = useHoy();
  const fechas = piso.item
    .filter((e) => !esTarea(e) && e.rep === 'ano')
    .map((entrada) => ({ entrada, dia: proxima(entrada, hoy) }))
    .sort((a, b) => a.dia.localeCompare(b.dia));
  return (
    <div className="page stackg">
      <Titulo objeto="mas">Fechas</Titulo>
      <section className="card stackg">
        <div className="row sp wrap">
          <h2>Cumpleaños y fechas que vuelven</h2>
          <button
            type="button"
            className="b2"
            onClick={() =>
              abrir(<EditorEntrada inicial={{ t: 'Cumpleaños de ', rep: 'ano', type: 'evento' }} />)
            }
          >
            Añadir
          </button>
        </div>
        <div>
          {fechas.map(({ entrada, dia }) => {
            const faltan = diasEntre(hoy, dia);
            return (
              <div key={entrada.id} className="it">
                <button type="button" className="t" onClick={() => abrir(<EditorEntrada id={entrada.id} />)}>
                  {entrada.t}
                  <br />
                  <span className="sm mut">{formatoDia(dia, { day: 'numeric', month: 'long' })}</span>
                </button>
                <b>{faltan ? `En ${plural(faltan, 'día', 'días')}` : 'Hoy'}</b>
              </div>
            );
          })}
          {fechas.length === 0 && <Vacio>Se repiten solos cada año.</Vacio>}
        </div>
      </section>
    </div>
  );
}
