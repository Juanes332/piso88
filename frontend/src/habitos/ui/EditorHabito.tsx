import { useForm } from '@tanstack/react-form';
import { Formulario } from '@/compartido/ui/Dialogo';
import { Campo, Eleccion } from '@/compartido/ui/campos';
import { useCambiar, usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { bot, nombresBot } from '@/pixel/dibujos.js';
import { nuevoId } from '@/registros/dominio';
import { bots, type Habito } from '../dominio';
import { deLunesADomingo, inicialDia, nombreDia } from './dias';

const opcionesBot = bots.map(
  (b) =>
    [
      b,
      <>
        <Arte de={bot(b)} />
        {nombresBot[b]}
      </>,
    ] as const,
);

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorHabito({ id, inicial }: { id?: string; inicial?: Partial<Habito> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const actual = id ? piso.buscar('hab', id) : undefined;
  const v = actual ?? inicial;
  const form = useForm({
    defaultValues: {
      n: v?.n ?? '',
      g: String(v?.g ?? 1),
      u: v?.u ?? '',
      c: v?.c ?? bots[piso.hab.length % bots.length] ?? 'pez',
      dy: v?.dy?.length ? v.dy : [...deLunesADomingo],
    },
    onSubmit: ({ value }) => {
      const parche = {
        kind: 'hab',
        n: value.n.trim(),
        g: Number(value.g) || 1,
        u: value.u.trim(),
        c: value.c,
        // Todos los días se guarda vacío.
        dy: value.dy.length === 7 ? [] : value.dy.toSorted((a, b) => a - b),
      };
      cambiar(
        actual ? { [actual.id]: parche } : { [nuevoId('h')]: { ...parche, o: Date.now() } },
        'Guardado',
      );
    },
  });
  if (id && !actual) return null;
  return (
    <Formulario
      titulo={actual ? 'Editar hábito' : 'Nuevo hábito'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="n">
        {(c) => (
          <Campo
            etiqueta="Nombre"
            valor={c.state.value}
            onCambiar={c.handleChange}
            required
            pattern=".*\S.*"
            maxLength={40}
          />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="g">
            {(c) => (
              <Campo
                etiqueta="Meta diaria"
                valor={c.state.value}
                onCambiar={c.handleChange}
                type="number"
                min={1}
                max={999}
                required
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="u">
            {(c) => (
              <Campo
                etiqueta="Unidad (opcional)"
                valor={c.state.value}
                onCambiar={c.handleChange}
                placeholder="min, pág."
                maxLength={10}
              />
            )}
          </form.Field>
        </div>
      </div>
      <form.Field name="dy">{(c) => <QueDias valor={c.state.value} onCambiar={c.handleChange} />}</form.Field>
      <form.Field name="c">
        {(c) => (
          <Eleccion
            etiqueta="Su bot"
            valor={c.state.value}
            opciones={opcionesBot}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
    </Formulario>
  );
}

function QueDias({ valor, onCambiar }: { valor: number[]; onCambiar: (dias: number[]) => void }) {
  return (
    <fieldset className="limpio">
      <legend>Qué días</legend>
      <div className="dz">
        {deLunesADomingo.map((n) => (
          <label key={n}>
            <input
              type="checkbox"
              aria-label={nombreDia[n]}
              checked={valor.includes(n)}
              onChange={(e) => onCambiar(e.target.checked ? [...valor, n] : valor.filter((x) => x !== n))}
            />
            {inicialDia[n]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
