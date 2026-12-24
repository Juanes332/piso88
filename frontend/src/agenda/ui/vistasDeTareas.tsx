import type { Dia } from '@/compartido/fechas';
import { Vacio } from '@/compartido/ui/piezas';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { cuadranteDe, cuadrantes, type Entrada, llevarACuadrante, marcar } from '../dominio';
import { Columna } from './Columna';
import { FilaTarea } from './FilaTarea';
import { useArrastre } from './useArrastre';

interface Props {
  pendientes: readonly Entrada[];
  hechas: readonly Entrada[];
  hoy: Dia;
}

export function Lista({ pendientes, hechas, hoy }: Props) {
  if (pendientes.length + hechas.length === 0)
    return (
      <section className="card">
        <Vacio>Sin tareas por aquí. Escribe la primera arriba.</Vacio>
      </section>
    );
  const secciones = [
    ['Vencidas', pendientes.filter((e) => e.d && e.d < hoy)],
    ['Hoy', pendientes.filter((e) => e.d === hoy)],
    ['Próximas', pendientes.filter((e) => e.d > hoy)],
    ['Sin fecha', pendientes.filter((e) => !e.d)],
    ['Hechas', hechas.slice(0, 30)],
  ] as const;
  return secciones.map(
    ([nombre, tareas]) =>
      tareas.length > 0 && (
        <section key={nombre} className="card seccion-tareas">
          <h2>{nombre}</h2>
          {tareas.map((t) => (
            <FilaTarea key={t.id} tarea={t} hoy={hoy} />
          ))}
        </section>
      ),
  );
}

export function Tablero({ pendientes, hechas, hoy }: Props) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const agarrar = useArrastre((id, columna) => {
    const tarea = piso.buscar('item', id);
    if (!tarea) return;
    if (columna !== 'ok')
      cambiar({ [id]: { ok: false, od: null, st: columna } }, columna ? 'En curso' : 'Por hacer');
    else if (!tarea.ok) cambiar(marcar(tarea, true, hoy, hoy, nuevoId()), 'Hecho');
  });
  return (
    <>
      <div className="cols k">
        <Columna
          nombre="Por hacer"
          zona=""
          tareas={pendientes.filter((e) => e.st !== 'curso')}
          onAgarrar={agarrar}
        />
        <Columna
          nombre="En curso"
          zona="curso"
          tareas={pendientes.filter((e) => e.st === 'curso')}
          onAgarrar={agarrar}
        />
        <Columna nombre="Hechas" zona="ok" tareas={hechas.slice(0, 12)} onAgarrar={agarrar} />
      </div>
      <p className="sm mut">Arrastra desde los puntos para cambiar de columna.</p>
    </>
  );
}

export function Matriz({ pendientes, hoy }: Omit<Props, 'hechas'>) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const agarrar = useArrastre((id, cuadrante) => {
    const tarea = piso.buscar('item', id);
    if (tarea) cambiar({ [id]: llevarACuadrante(tarea, Number(cuadrante), hoy) }, 'Movida');
  });
  return (
    <>
      <div className="cols q">
        {cuadrantes.map((nombre, i) => (
          <Columna
            key={nombre}
            nombre={nombre}
            zona={String(i)}
            tareas={pendientes.filter((e) => cuadranteDe(e, hoy) === i)}
            onAgarrar={agarrar}
          />
        ))}
      </div>
      <p className="sm mut">
        Arriba, lo importante (prioridad media o alta). A la izquierda, lo que vence en dos días o menos.
      </p>
    </>
  );
}
