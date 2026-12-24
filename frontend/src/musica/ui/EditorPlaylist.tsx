import { useForm } from '@tanstack/react-form';
import { Area, Campo, type Opcion, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import type { Playlist } from '../dominio';
import { enlaceSeguro } from '../enlaces';
import { ALGO_ESCRITO, CampoEnlace } from './campos';

const momentos = ['Despertar', 'Enfocarme', 'Moverme', 'Cocinar', 'Fiesta', 'Bajar el ritmo', 'Dormir'].map(
  (m): Opcion<string> => [m, m],
);

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorPlaylist({ id, inicial }: { id?: string; inicial?: Partial<Playlist> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const actual = id ? piso.buscar('plist', id) : undefined;
  const v = actual ?? inicial;
  const form = useForm({
    defaultValues: { t: v?.t ?? '', mo: v?.mo || 'Despertar', l: v?.l ?? '', so: v?.so ?? '' },
    onSubmit: ({ value }) =>
      cambiar(
        {
          [actual?.id ?? nuevoId()]: {
            kind: 'plist',
            t: value.t.trim(),
            mo: value.mo,
            l: enlaceSeguro(value.l),
            so: value.so.trim(),
          },
        },
        'Guardado',
      ),
  });
  if (id && !actual) return null;
  return (
    <Formulario
      titulo={actual ? 'Editar playlist' : 'Nueva playlist'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Nombre"
            required
            pattern={ALGO_ESCRITO}
            maxLength={60}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="mo">
        {(c) => (
          <Selector etiqueta="Momento" valor={c.state.value} opciones={momentos} onCambiar={c.handleChange} />
        )}
      </form.Field>
      <form.Field name="l">
        {(c) => <CampoEnlace etiqueta="Enlace (opcional)" valor={c.state.value} onCambiar={c.handleChange} />}
      </form.Field>
      <form.Field name="so">
        {(c) => (
          <Area
            etiqueta="Canciones, una por línea"
            rows={6}
            maxLength={25_000}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
