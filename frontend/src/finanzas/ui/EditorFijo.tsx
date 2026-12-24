import { useForm } from '@tanstack/react-form';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { leerMonto } from '../dominio';
import { montoObligatorio, textoMonto } from './monto';

/** Sin `id` crea uno nuevo. */
export function EditorFijo({ id }: { id?: string }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const previo = id ? piso.buscar('fijo', id) : undefined;
  const form = useForm({
    defaultValues: { t: previo?.t ?? '', n: textoMonto(previo?.n), day: String(previo?.day ?? 1) },
  });
  if (id && !previo) return null;
  const guardar = () => {
    const { t, n, day } = form.state.values;
    cambiar(
      { [id ?? nuevoId()]: { kind: 'fijo', t: t.trim(), n: leerMonto(n), day: Number(day) } },
      'Guardado',
    );
  };
  return (
    <Formulario
      titulo={previo ? 'Editar gasto fijo' : 'Nuevo gasto fijo'}
      onEnviar={guardar}
      onEliminar={previo && (() => cambiar({ [previo.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Qué es"
            valor={c.state.value}
            onCambiar={c.handleChange}
            required
            pattern=".*\S.*"
            maxLength={40}
            placeholder="Arriendo, suscripción"
          />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="n">
            {(c) => (
              <Campo
                etiqueta="Cuánto al mes"
                valor={c.state.value}
                onCambiar={c.handleChange}
                {...montoObligatorio}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="day">
            {(c) => (
              <Campo
                etiqueta="Día de cobro"
                valor={c.state.value}
                onCambiar={c.handleChange}
                type="number"
                min={1}
                max={31}
                required
              />
            )}
          </form.Field>
        </div>
      </div>
    </Formulario>
  );
}
