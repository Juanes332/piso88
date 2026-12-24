import { diasDelMes, formatoDia, hoy, type Mes, mesDe, plural } from '@/compartido/fechas';
import { usePiso } from '@/piso/consultas';
import { Escena } from '@/pixel/Escena';
import { balance } from '../reglas';
import { useDinero } from './monto';

/** Lo que queda del mes. El nivel de la bóveda baja con cada gasto. */
export function Boveda({ mes }: { mes: Mes }) {
  const { piso } = usePiso();
  const dinero = useDinero();
  const { total, queda } = balance(piso, mes);
  const esActual = mes === mesDe(hoy());
  const dias = diasDelMes(mes).filter((d) => d >= hoy()).length;
  const detalle = () => {
    if (!total) return 'Pon uno en Presupuesto y el nivel bajará con cada gasto.';
    if (!esActual) return 'Lo que quedó tras gastos y fijos';
    if (queda < 0) return 'Te pasaste del presupuesto';
    return `${dinero(Math.floor((queda / dias) * 100) / 100)} al día durante ${plural(dias, 'día', 'días')}`;
  };
  return (
    <div id="tank">
      <Escena tipo="vault" id="tkc" mundo={{ boveda: total ? Math.max(0, Math.min(1, queda / total)) : 1 }} />
      <div className="tx">
        <p>{esActual ? 'Te queda este mes' : formatoDia(`${mes}-01`, { month: 'long', year: 'numeric' })}</p>
        <p className="num big">{total ? dinero(queda) : 'Sin presupuesto'}</p>
        <p>{detalle()}</p>
      </div>
    </div>
  );
}
