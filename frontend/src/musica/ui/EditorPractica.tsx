import { useForm } from '@tanstack/react-form';
import { hoy } from '@/compartido/fechas';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import type { Practica } from '../dominio';
import { ALGO_ESCRITO } from './campos';

/** Sin `id` crea uno nuevo, con los valores de `inicial` y el último instrumento practicado. */
export function EditorPractica({ id, inicial }: { id?: string; inicial?: Partial<Practica> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const actual = id ? piso.buscar('prac', id) : undefined;
  const v = actual ?? inicial;
  const ultima = piso.prac.toSorted((a, b) => b.d.localeCompare(a.d))[0];
  const form = useForm({
    defaultValues: {
      ins: v?.ins || (ultima?.ins ?? ''),
      min: String(Math.min(999, v?.min || 30)),
      d: v?.d || hoy(),
      nt: v?.nt ?? '',
    },
    onSubmit: ({ value }) =>
      cambiar(
        {
          [actual?.id ?? nuevoId()]: {
            kind: 'prac',
            ins: value.ins.trim(),
            min: Number(value.min),
            d: value.d,
            nt: value.nt.trim(),
          },
        },
        'Guardado',
      ),
  });
  if (id && !actual) return null;
  return (
    <Formulario
      titulo={actual ? 'Editar sesión' : 'Anotar práctica'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="ins">
        {(c) => (
          <Campo
            etiqueta="Instrumento o voz"
            required
            pattern={ALGO_ESCRITO}
            maxLength={30}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="min">
            {(c) => (
              <Campo
                etiqueta="Minutos"
                type="number"
                min={1}
                max={999}
                required
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="d">
            {(c) => (
              <Campo etiqueta="Día" type="date" required valor={c.state.value} onCambiar={c.handleChange} />
            )}
          </form.Field>
        </div>
      </div>
      <form.Field name="nt">
        {(c) => (
          <Campo etiqueta="Qué practicaste" maxLength={80} valor={c.state.value} onCambiar={c.handleChange} />
        )}
      </form.Field>
    </Formulario>
  );
}
