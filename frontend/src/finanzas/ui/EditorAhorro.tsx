import { useForm } from '@tanstack/react-form';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { leerMonto } from '../dominio';
import { campoMonto, montoObligatorio, textoMonto } from './monto';

/** Sin `id` crea uno nuevo. */
export function EditorAhorro({ id }: { id?: string }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const previo = id ? piso.buscar('ahorro', id) : undefined;
  const form = useForm({
    defaultValues: { t: previo?.t ?? '', n: textoMonto(previo?.n), k: textoMonto(previo?.k) },
  });
  if (id && !previo) return null;
  const guardar = () => {
    const { t, n, k } = form.state.values;
    cambiar(
      { [id ?? nuevoId()]: { kind: 'ahorro', t: t.trim(), n: leerMonto(n), k: leerMonto(k) } },
      'Guardado',
    );
  };
  return (
    <Formulario
      titulo={previo ? 'Editar ahorro' : 'Nueva meta de ahorro'}
      onEnviar={guardar}
      onEliminar={previo && (() => cambiar({ [previo.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Para qué"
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
          <form.Field name="n">
            {(c) => (
              <Campo etiqueta="Meta" valor={c.state.value} onCambiar={c.handleChange} {...montoObligatorio} />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="k">
            {(c) => (
              <Campo etiqueta="Llevas" valor={c.state.value} onCambiar={c.handleChange} {...campoMonto} />
            )}
          </form.Field>
        </div>
      </div>
    </Formulario>
  );
}
