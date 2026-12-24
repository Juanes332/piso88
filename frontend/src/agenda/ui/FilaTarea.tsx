import { useNavigate } from '@tanstack/react-router';
import { type Dia, formatoDia, sumar } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { useCambiar } from '@/piso/consultas';
import { type Entrada, prioridades, repeticiones } from '../dominio';
import { EditorEntrada } from './EditorEntrada';
import { useMarcarEntrada } from './useMarcarEntrada';

const E = { letra: 'E', color: '#8f8dad' };
/** El rango de la misión según su prioridad. */
const rangos = [
  E,
  { letra: 'D', color: '#7fd6a0' },
  { letra: 'B', color: '#a98cf0' },
  { letra: 'A', color: '#ffc27a' },
];

function cuando(e: Entrada, hoy: Dia) {
  if (!e.d) return '';
  const corto = () => formatoDia(e.d, { day: 'numeric', month: 'short' });
  const dia =
    e.d === hoy
      ? 'Hoy'
      : e.d === sumar(hoy, 1)
        ? 'Mañana'
        : e.d < hoy && !e.ok
          ? `Vencida, ${corto()}`
          : formatoDia(e.d, { weekday: 'short', day: 'numeric', month: 'short' });
  return e.h ? `${dia} ${e.h}` : dia;
}
const detalle = (e: Entrada, hoy: Dia) =>
  [
    cuando(e, hoy),
    e.li,
    e.rep && repeticiones[e.rep],
    ...e.tags.map((x) => `#${x}`),
    e.fm > 0 && `${e.fm} min de enfoque`,
  ]
    .filter(Boolean)
    .join(' · ');

export function FilaTarea({ tarea, hoy }: { tarea: Entrada; hoy: Dia }) {
  const { abrir } = useDialogos();
  const navegar = useNavigate();
  const marcar = useMarcarEntrada();
  const rango = rangos[tarea.pr] ?? E;
  const prioridad = tarea.pr ? `, prioridad ${prioridades[tarea.pr]?.toLowerCase()}` : '';
  return (
    <div className={`tk p${tarea.pr}`}>
      <div className="row">
        <button
          type="button"
          className="ck"
          aria-pressed={tarea.ok}
          aria-label={`Marcar ${tarea.t}${prioridad}`}
          onClick={() => marcar(tarea, hoy)}
        />
        <button type="button" className="t" onClick={() => abrir(<EditorEntrada id={tarea.id} />)}>
          {!tarea.ok && (
            <b className="rkc" style={{ background: rango.color }} title={`Misión de rango ${rango.letra}`}>
              {rango.letra}
            </b>
          )}
          <span className={tarea.ok ? 'done' : undefined}>{tarea.t}</span>
          <span className="mt2">{detalle(tarea, hoy)}</span>
        </button>
        {!tarea.ok && (
          <button
            type="button"
            className="b2 sm"
            onClick={() => void navegar({ to: '/enfoque', search: { tarea: tarea.id } })}
          >
            Enfocar
          </button>
        )}
      </div>
      {!tarea.ok && <Subtareas tarea={tarea} />}
    </div>
  );
}

function Subtareas({ tarea }: { tarea: Entrada }) {
  const cambiar = useCambiar();
  const alternar = (n: number) => {
    const sub = tarea.sub.map((s, i) => (i === n ? { ...s, ok: !s.ok } : s));
    cambiar({ [tarea.id]: { sub } }, sub.every((s) => s.ok) ? 'Todas las subtareas hechas' : 'Guardado');
  };
  // Sin id propio y con textos repetibles, la posición es lo que identifica a una subtarea.
  return tarea.sub.map((s, n) => (
    <button key={n} type="button" className="sb" aria-pressed={s.ok} onClick={() => alternar(n)}>
      {s.t}
    </button>
  ));
}
