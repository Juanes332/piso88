import { useForm } from '@tanstack/react-form';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { ID_AJUSTES } from '@/piso/dominio';

export function EditorMetaAnual() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const form = useForm({ defaultValues: { libros: String(piso.ajustes.bg) } });
  return (
    <Formulario
      titulo="Meta de lectura"
      onEnviar={() => cambiar({ [ID_AJUSTES]: { bg: Number(form.state.values.libros) } }, 'Guardado')}
    >
      <form.Field name="libros">
        {(c) => (
          <Campo
            etiqueta="Libros este año"
            valor={c.state.value}
            onCambiar={c.handleChange}
            type="number"
            min={1}
            max={365}
            required
          />
        )}
      </form.Field>
    </Formulario>
  );
}
