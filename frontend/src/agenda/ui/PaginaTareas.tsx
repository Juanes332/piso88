import { getRouteApi } from '@tanstack/react-router';
import { plural } from '@/compartido/fechas';
import type { Opcion } from '@/compartido/ui/campos';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Chips, Titulo } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { esTarea, listasDe } from '../dominio';
import { CapturaTarea } from './CapturaTarea';
import { EditorEntrada } from './EditorEntrada';
import { useHoy } from '@/compartido/ui/useAhora';
import { Lista, Matriz, Tablero } from './vistasDeTareas';
import './estilos.css';

const ruta = getRouteApi('/_piso/tareas');
const vistas: readonly Opcion<'lista' | 'tablero' | 'matriz'>[] = [
  ['lista', 'Lista'],
  ['tablero', 'Tablero'],
  ['matriz', 'Matriz'],
];

export function PaginaTareas() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const hoy = useHoy();
  const navegar = ruta.useNavigate();
  const { vista = 'lista', filtro: pedido = '' } = ruta.useSearch();

  const todas = piso.item.filter(esTarea);
  const filtros = [...listasDe(piso.item), ...new Set(todas.flatMap((e) => e.tags.map((x) => `#${x}`)))];
  // Un filtro que ya no existe no debe dejar la pantalla vacía.
  const filtro = filtros.includes(pedido) ? pedido : '';
  const lista = filtro && !filtro.startsWith('#') ? filtro : 'Personal';

  const visibles = todas.filter(
    (e) =>
      !filtro ||
      (filtro.startsWith('#') ? e.tags.includes(filtro.slice(1)) : (e.li || 'Personal') === filtro),
  );
  const pendientes = visibles
    .filter((e) => !e.ok)
    .sort((a, b) => (a.d || '9').localeCompare(b.d || '9') || b.pr - a.pr);
  const hechas = visibles.filter((e) => e.ok).sort((a, b) => (b.od || b.d).localeCompare(a.od || a.d));
  const paraHoy = todas.filter((e) => !e.ok && e.d && e.d <= hoy).length;
  const hechasHoy = todas.filter((e) => e.ok && e.od === hoy).length;

  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <div>
          <Titulo objeto="tareas">Tareas</Titulo>
          <p className="mut bajada">
            {paraHoy ? `${paraHoy} para hoy` : 'Nada urgente hoy'}, {plural(hechasHoy, 'hecha', 'hechas')}.
          </p>
        </div>
        <button
          type="button"
          className="b"
          onClick={() => abrir(<EditorEntrada inicial={{ type: 'tarea', li: lista }} />)}
        >
          Nueva tarea
        </button>
      </div>
      <CapturaTarea lista={lista} />
      <Chips
        etiqueta="Vista"
        opciones={vistas}
        valor={vista}
        onElegir={(v) =>
          void navegar({
            search: (s) => ({ ...s, vista: v === 'lista' ? undefined : v }),
            resetScroll: false,
          })
        }
      />
      <Chips
        etiqueta="Lista"
        opciones={[['', 'Todas'], ...filtros.map((x) => [x, x] as const)]}
        valor={filtro}
        onElegir={(v) =>
          void navegar({ search: (s) => ({ ...s, filtro: v || undefined }), resetScroll: false })
        }
      />
      <div className="stackg">
        {vista === 'lista' && <Lista pendientes={pendientes} hechas={hechas} hoy={hoy} />}
        {vista === 'tablero' && <Tablero pendientes={pendientes} hechas={hechas} hoy={hoy} />}
        {vista === 'matriz' && <Matriz pendientes={pendientes} hoy={hoy} />}
      </div>
    </div>
  );
}
