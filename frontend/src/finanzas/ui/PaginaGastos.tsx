import { getRouteApi } from '@tanstack/react-router';
import { hoy, mesDe, moverMes } from '@/compartido/fechas';
import { Pasos, Titulo } from '@/compartido/ui/piezas';
import { Boveda } from './Boveda';
import { GastoPorDia, Movimientos, Reparto } from './DelMes';
import './estilos.css';
import { Ahorros, GastosFijos } from './Previstos';
import { RegistroRapido } from './RegistroRapido';

const ruta = getRouteApi('/_piso/gastos');

export function PaginaGastos() {
  const actual = mesDe(hoy());
  const { mes = actual } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const mover = (n: 1 | -1) => {
    const otro = moverMes(mes, n);
    void navegar({ search: { mes: otro === actual ? undefined : otro }, replace: true, resetScroll: false });
  };
  return (
    <div className="page stackg">
      <div className="row sp">
        <Titulo objeto="dinero">Gastos</Titulo>
        <Pasos de="Mes" onMover={mover} />
      </div>
      <Boveda mes={mes} />
      <div className="two">
        <div className="stackg">
          <RegistroRapido />
          <Reparto mes={mes} />
          <GastosFijos mes={mes} />
        </div>
        <div className="stackg">
          <GastoPorDia mes={mes} />
          <Ahorros />
          <Movimientos mes={mes} />
        </div>
      </div>
    </div>
  );
}
