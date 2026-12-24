import { getRouteApi } from '@tanstack/react-router';
import { aFecha, type Dia, formatoDia, hoy, lunesDe, semanaDe, sumar } from '@/compartido/fechas';
import { Pasos, Titulo } from '@/compartido/ui/piezas';
import { semanaVecina } from '@/compartido/semana';
import { listaDeCompra } from '@/listas/dominio';
import { ElementosDeLista } from '@/listas/ui/ElementosDeLista';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { MenuDelDia } from './MenuDelDia';
import './estilos.css';

const ruta = getRouteApi('/_piso/comidas');

export function PaginaComidas() {
  const dia = hoy();
  const { semana = lunesDe(dia) } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const ir = (destino?: Dia) => void navegar({ search: { semana: destino }, resetScroll: false });
  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <div>
          <Titulo objeto="comidas">Comidas</Titulo>
          <p id="mlt" className="mut">
            Del {aFecha(semana).getDate()} al{' '}
            {formatoDia(sumar(semana, 6), { day: 'numeric', month: 'long' }).toLowerCase()}
          </p>
        </div>
        <Pasos de="Semana" onMover={(n) => ir(semanaVecina(semana, n))} onHoy={() => ir()} />
      </div>
      <div id="mls">
        {semanaDe(semana).map((d) => (
          <MenuDelDia key={d} dia={d} esHoy={d === dia} />
        ))}
      </div>
      <ListaDeLaCompra />
    </div>
  );
}

function ListaDeLaCompra() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const lista = listaDeCompra(piso.chk);
  return (
    <section className="card stackg">
      <h2>Lista de la compra</h2>
      {lista ? (
        <ElementosDeLista key={lista.id} lista={lista} />
      ) : (
        <button
          type="button"
          className="b"
          onClick={() => cambiar({ [nuevoId()]: { kind: 'chk', t: 'Compra', its: [] } })}
        >
          Crear lista de la compra
        </button>
      )}
    </section>
  );
}
