import { useForm } from '@tanstack/react-form';
import { useId } from 'react';
import { hoy } from '@/compartido/fechas';
import { Area, Campo, Eleccion, type Opcion, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { type Entrada, listasDe, type Repeticion, repeticiones } from '../dominio';
import './estilos.css';

const tipos: readonly Opcion<Entrada['type']>[] = [
  ['evento', 'Evento'],
  ['tarea', 'Tarea'],
];
const opcionesPrioridad: readonly Opcion<string>[] = [
  ['0', 'Sin prioridad (rango E)'],
  ['1', 'Baja (rango D)'],
  ['2', 'Media (rango B)'],
  ['3', 'Alta (rango A)'],
];
const opcionesRepetir: readonly Opcion<Repeticion>[] = [
  ['', repeticiones['']],
  ['dia', repeticiones.dia],
  ['lab', repeticiones.lab],
  ['sem', repeticiones.sem],
  ['mes', repeticiones.mes],
  ['ano', repeticiones.ano],
];
const duraciones: readonly Opcion<string>[] = [
  ['30', '30 min'],
  ['45', '45 min'],
  ['60', '1 hora'],
  ['90', '1 h 30'],
  ['120', '2 horas'],
  ['180', '3 horas'],
  ['240', '4 horas'],
  ['480', '8 horas'],
];
const duracionesCon = (min: string) =>
  duraciones.some(([v]) => v === min) ? duraciones : [...duraciones, [min, `${min} min`] as const];

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorEntrada({ id, inicial = {} }: { id?: string; inicial?: Partial<Entrada> }) {
  const { piso } = usePiso();
  const actual = id ? piso.buscar('item', id) : undefined;
  if (id && !actual) return null;
  return <FormularioEntrada actual={actual} inicial={actual ?? inicial} listas={listasDe(piso.item)} />;
}

function FormularioEntrada({
  actual,
  inicial: v,
  listas,
}: {
  actual: Entrada | undefined;
  inicial: Partial<Entrada>;
  listas: readonly string[];
}) {
  const cambiar = useCambiar();
  const idListas = useId();
  const tipoInicial = v.type ?? 'evento';
  const min = String(v.min || 60);
  const form = useForm({
    defaultValues: {
      t: v.t ?? '',
      type: tipoInicial,
      d: v.d ?? (tipoInicial === 'tarea' ? '' : hoy()),
      h: v.h ?? '',
      pr: String(v.pr ?? 0),
      rep: v.rep ?? '',
      li: v.li || (tipoInicial === 'tarea' ? 'Personal' : ''),
      etiquetas: (v.tags ?? []).join(' '),
      subtareas: (v.sub ?? []).map((s) => s.t).join('\n'),
      nt: v.nt ?? '',
      min,
      mio: v.mio ?? false,
    },
    onSubmit: ({ value: { etiquetas, subtareas, ...x } }) =>
      cambiar(
        {
          [actual?.id ?? nuevoId()]: {
            ...x,
            kind: 'item',
            t: x.t.trim(),
            // Un evento o algo que se repite necesita un día del que partir.
            d: x.d || (x.type === 'evento' || x.rep ? hoy() : ''),
            pr: Number(x.pr),
            min: Number(x.min),
            li: x.li.trim(),
            nt: x.nt.trim(),
            tags: etiquetas.split(/[\s,#]+/).filter(Boolean),
            sub: subtareas
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((t) => ({ t, ok: v.sub?.some((s) => s.t === t && s.ok) ?? false })),
            ...(v.mu ? { mu: true } : {}),
          },
        },
        'Guardado',
      ),
  });
  return (
    <Formulario
      titulo={actual ? 'Editar' : tipoInicial === 'tarea' ? 'Nueva tarea' : 'Añadir a tu agenda'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Qué"
            required
            pattern=".*\S.*"
            maxLength={160}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="type">
        {(c) => (
          <Eleccion etiqueta="Tipo" opciones={tipos} valor={c.state.value} onCambiar={c.handleChange} />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="d">
            {(c) => <Campo etiqueta="Día" type="date" valor={c.state.value} onCambiar={c.handleChange} />}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="h">
            {(c) => <Campo etiqueta="Hora" type="time" valor={c.state.value} onCambiar={c.handleChange} />}
          </form.Field>
        </div>
      </div>
      <div className="row">
        <div className="g">
          <form.Field name="pr">
            {(c) => (
              <Selector
                etiqueta="Prioridad"
                opciones={opcionesPrioridad}
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="rep">
            {(c) => (
              <Selector
                etiqueta="Repetir"
                opciones={opcionesRepetir}
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
      </div>
      <div className="row">
        <div className="g">
          <form.Field name="li">
            {(c) => (
              <Campo
                etiqueta="Lista"
                list={idListas}
                maxLength={24}
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="etiquetas">
            {(c) => (
              <Campo
                etiqueta="Etiquetas"
                placeholder="casa ideas"
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
      </div>
      <datalist id={idListas}>
        {listas.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>
      <form.Field name="subtareas">
        {(c) => <Area etiqueta="Subtareas, una por línea" valor={c.state.value} onCambiar={c.handleChange} />}
      </form.Field>
      <form.Field name="nt">
        {(c) => (
          <Area
            etiqueta="Notas o lugar"
            rows={2}
            maxLength={10_000}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="min">
        {(c) => (
          <Selector
            etiqueta="Duración"
            opciones={duracionesCon(min)}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="mio">
        {(c) => (
          <label className="row casilla">
            <input
              type="checkbox"
              checked={c.state.value}
              onChange={(e) => c.handleChange(e.target.checked)}
            />
            Es tiempo para mí
          </label>
        )}
      </form.Field>
    </Formulario>
  );
}
