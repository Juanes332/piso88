import { useForm } from '@tanstack/react-form';
import { Area } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';

/** Sin `id` crea una nueva. */
export function EditorNota({ id }: { id?: string }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const nota = id ? piso.buscar('nota', id) : undefined;
  const form = useForm({
    defaultValues: { texto: nota?.t ?? '' },
    onSubmit: ({ value }) =>
      cambiar({ [id ?? nuevoId()]: { kind: 'nota', t: value.texto.trim() } }, 'Guardado'),
  });
  return (
    <Formulario
      titulo={nota ? 'Editar nota' : 'Nueva nota'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={id && nota ? () => cambiar({ [id]: null }, 'Eliminado') : undefined}
    >
      <form.Field name="texto">
        {(c) => (
          <Area
            etiqueta="Texto"
            rows={5}
            required
            maxLength={5000}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
