import { useDialogos } from '@/compartido/ui/Dialogo';
import { type Entrada, prioridades } from '../dominio';
import { EditorEntrada } from './EditorEntrada';
import { Tirador } from './Tirador';
import type { Agarrar } from './useArrastre';

interface Props {
  nombre: string;
  zona: string;
  tareas: readonly Entrada[];
  onAgarrar: Agarrar;
}
/** Una columna del tablero o un cuadrante de la matriz. */
export const Columna = ({ nombre, zona, tareas, onAgarrar }: Props) => (
  <div className="colm" data-zona={zona}>
    <h3>
      {nombre} <span>{tareas.length}</span>
    </h3>
    {tareas.map((t) => (
      <Tarjeta key={t.id} tarea={t} onAgarrar={onAgarrar} />
    ))}
  </div>
);

function Tarjeta({ tarea, onAgarrar }: { tarea: Entrada; onAgarrar: Agarrar }) {
  const { abrir } = useDialogos();
  return (
    <div className={`ch tarea p${tarea.pr}${tarea.ok ? ' ok' : ''}`}>
      <button type="button" onClick={() => abrir(<EditorEntrada id={tarea.id} />)}>
        {tarea.t}
        {tarea.pr > 0 && (
          <>
            <br />
            <span className="sm">Prioridad {prioridades[tarea.pr]?.toLowerCase()}</span>
          </>
        )}
      </button>
      <Tirador entrada={tarea} onAgarrar={onAgarrar} />
    </div>
  );
}
