import { useForm } from '@tanstack/react-form';
import { Formulario } from '@/compartido/ui/Dialogo';
import { Area, Campo } from '@/compartido/ui/campos';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { desdeLineas, type Lista } from '../dominio';

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorLista({ id, inicial }: { id?: string; inicial?: Partial<Lista> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const actual = id ? piso.buscar('chk', id) : undefined;
  const v = actual ?? inicial;
  const its = v?.its ?? [];
  const form = useForm({
    defaultValues: { t: v?.t ?? '', lineas: its.map((x) => x.t).join('\n') },
    onSubmit: ({ value }) =>
      cambiar(
        {
          [actual?.id ?? nuevoId()]: {
            kind: 'chk',
            t: value.t.trim(),
            its: desdeLineas(its, value.lineas),
          },
        },
        'Guardado',
      ),
  });
  if (id && !actual) return null;
  return (
    <Formulario
      titulo={actual ? 'Editar lista' : 'Nueva lista'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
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
      <form.Field name="lineas">
        {(c) => (
          <Area
            etiqueta="Elementos, uno por línea"
            valor={c.state.value}
            onCambiar={c.handleChange}
            rows={6}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
