import { Ajustes } from '@/ajustes/ui/Ajustes';
import { aFecha, diasDelMes, formatoDia, hoy, type Mes, plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Barra, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { categorias, colorCategoria } from '../dominio';
import { movimientosDe } from '../reglas';
import { EditorMovimiento } from './EditorMovimiento';
import { useDinero } from './monto';

function useGastos(mes: Mes) {
  const { piso } = usePiso();
  return movimientosDe(piso, mes).filter((g) => g.c !== 'Ingreso');
}

export function Reparto({ mes }: { mes: Mes }) {
  const { abrir } = useDialogos();
  const dinero = useDinero();
  const gastos = useGastos(mes);
  const reparto = categorias
    .map((c) => ({ c, n: gastos.filter((g) => g.c === c).reduce((a, g) => a + g.n, 0) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
  const mayor = reparto[0]?.n ?? 1;
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>En qué se fue</h2>
        <button type="button" className="b2" onClick={() => abrir(<Ajustes />)}>
          Presupuesto
        </button>
      </div>
      <div id="cats" className="stackg">
        {reparto.map(({ c, n }) => (
          <div key={c}>
            <div className="row sp">
              <b>{c}</b>
              <span>{dinero(n)}</span>
            </div>
            <Barra de={n / mayor} color={colorCategoria[c]} />
          </div>
        ))}
        {!reparto.length && <Vacio>Aún no hay gastos este mes.</Vacio>}
      </div>
    </section>
  );
}

const colorDelDia = (dia: string, gastado: number) => {
  if (dia === hoy()) return 'var(--acc)';
  return dia < hoy() && !gastado ? '#7fd6a0' : undefined;
};
export function GastoPorDia({ mes }: { mes: Mes }) {
  const dinero = useDinero();
  const gastos = useGastos(mes);
  const dias = diasDelMes(mes).map((d) => ({
    d,
    n: gastos.filter((g) => g.d === d).reduce((a, g) => a + g.n, 0),
  }));
  const mayor = Math.max(1, ...dias.map((x) => x.n));
  const sinGastar = dias.filter((x) => x.d <= hoy() && !x.n).length;
  return (
    <section className="card stackg">
      <h2>{plural(sinGastar, 'día', 'días')} sin gastar</h2>
      <div id="gdy" role="img" aria-label="Gasto por día del mes">
        {dias.map(({ d, n }) => (
          <i
            key={d}
            title={`${aFecha(d).getDate()}: ${dinero(n)}`}
            style={{
              height: `${n ? 6 + (n / mayor) * 94 : 3}%`,
              background: colorDelDia(d, n),
              opacity: d > hoy() ? 0.35 : undefined,
            }}
          />
        ))}
      </div>
      <p className="sm mut">Una barra por día. En verde, los días sin gastar.</p>
    </section>
  );
}

export function Movimientos({ mes }: { mes: Mes }) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const dinero = useDinero();
  const movimientos = movimientosDe(piso, mes);
  return (
    <section className="card stackg">
      <h2>Movimientos del mes</h2>
      <div>
        {movimientos.map((g) => (
          <div key={g.id} className="it">
            <button type="button" className="t" onClick={() => abrir(<EditorMovimiento id={g.id} />)}>
              {g.s || g.c}
              <br />
              <span className="sm mut">
                {formatoDia(g.d, { day: 'numeric', month: 'short' })}, {g.c}
              </span>
            </button>
            <b>
              {g.c === 'Ingreso' && '+'}
              {dinero(g.n)}
            </b>
          </div>
        ))}
        {!movimientos.length && <Vacio>Anota el primero cuando pase.</Vacio>}
      </div>
    </section>
  );
}
