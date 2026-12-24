import { useForm } from '@tanstack/react-form';
import { hoy } from '@/compartido/fechas';
import { Campo, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { categorias, leerMonto, type Movimiento } from '../dominio';
import { montoObligatorio, textoMonto } from './monto';

const opciones = categorias.map((c) => [c, c] as const);
const valoresDe = (m: Partial<Movimiento>) => ({
  n: textoMonto(m.n),
  c: m.c ?? 'Comida',
  s: m.s ?? '',
  d: m.d ?? hoy(),
});

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorMovimiento({ id, inicial = {} }: { id?: string; inicial?: Partial<Movimiento> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const previo = id ? piso.buscar('gasto', id) : undefined;
  const form = useForm({ defaultValues: valoresDe(previo ?? inicial) });
  if (id && !previo) return null;
  const guardar = () => {
    const { n, c, s, d } = form.state.values;
    cambiar({ [id ?? nuevoId('g')]: { kind: 'gasto', n: leerMonto(n), c, s: s.trim(), d } }, 'Guardado');
  };
  return (
    <Formulario
      titulo={previo ? 'Editar gasto' : 'Nuevo gasto'}
      onEnviar={guardar}
      onEliminar={previo && (() => cambiar({ [previo.id]: null }, 'Eliminado'))}
    >
      <form.Field name="n">
        {(c) => (
          <Campo etiqueta="Cuánto" valor={c.state.value} onCambiar={c.handleChange} {...montoObligatorio} />
        )}
      </form.Field>
      <form.Field name="c">
        {(c) => (
          <Selector
            etiqueta="Categoría"
            valor={c.state.value}
            opciones={opciones}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="s">
        {(c) => <Campo etiqueta="En qué" valor={c.state.value} onCambiar={c.handleChange} maxLength={200} />}
      </form.Field>
      <form.Field name="d">
        {(c) => (
          <Campo
            etiqueta="Día"
            valor={c.state.value}
            onCambiar={c.handleChange}
            type="date"
            max="2099-12-31"
            required
          />
        )}
      </form.Field>
    </Formulario>
  );
}
