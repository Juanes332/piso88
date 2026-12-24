import { aFecha, hoy, type Mes, mesDe, plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Barra, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { EditorAhorro } from './EditorAhorro';
import { EditorFijo } from './EditorFijo';
import { useDinero } from './monto';

function cuandoSeCobra(dia: number) {
  const faltan = dia - aFecha(hoy()).getDate();
  if (faltan < 0) return ', ya pasó';
  return faltan ? `, en ${plural(faltan, 'día', 'días')}` : ', es hoy';
}

export function GastosFijos({ mes }: { mes: Mes }) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const dinero = useDinero();
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Gastos fijos</h2>
        <button type="button" className="b2" onClick={() => abrir(<EditorFijo />)}>
          Añadir
        </button>
      </div>
      <div>
        {piso.fijo
          .toSorted((a, b) => a.day - b.day)
          .map((f) => (
            <div key={f.id} className="it">
              <button type="button" className="t" onClick={() => abrir(<EditorFijo id={f.id} />)}>
                {f.t}
                <br />
                <span className="sm mut">
                  Día {f.day}
                  {mes === mesDe(hoy()) && cuandoSeCobra(f.day)}
                </span>
              </button>
              <b>{dinero(f.n)}</b>
            </div>
          ))}
        {!piso.fijo.length && (
          <Vacio>Arriendo, servicios, suscripciones. Se descuentan solos cada mes.</Vacio>
        )}
      </div>
    </section>
  );
}

export function Ahorros() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const dinero = useDinero();
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Ahorro</h2>
        <button type="button" className="b2" onClick={() => abrir(<EditorAhorro />)}>
          Añadir
        </button>
      </div>
      <div id="aho">
        {piso.ahorro.map((a) => (
          <button key={a.id} type="button" onClick={() => abrir(<EditorAhorro id={a.id} />)}>
            <span className="row sp">
              <b>{a.t}</b>
              <span>
                {dinero(a.k)} de {dinero(a.n)}
              </span>
            </span>
            <Barra de={a.k / (a.n || 1)} color="var(--acc)" />
          </button>
        ))}
        {!piso.ahorro.length && <Vacio>Ponle nombre a lo que ahorras.</Vacio>}
      </div>
    </section>
  );
}
