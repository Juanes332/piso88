import { useForm } from '@tanstack/react-form';
import { Area, Campo, Eleccion, type Opcion, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { type Disco, estadosDisco } from '../dominio';
import { enlaceSeguro } from '../enlaces';
import { ALGO_ESCRITO, CampoEnlace } from './campos';

const clases = ['Canción', 'Álbum', 'Artista', 'Podcast'].map((c): Opcion<string> => [c, c]);
const estados = estadosDisco.map((e, i): Opcion<string> => [String(i), e]);
const notas = [0, 1, 2, 3, 4, 5].map((n): Opcion<string> => [String(n), n ? '★'.repeat(n) : 'Sin nota']);

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorDisco({ id, inicial }: { id?: string; inicial?: Partial<Disco> }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const actual = id ? piso.buscar('disco', id) : undefined;
  const v = actual ?? inicial;
  const form = useForm({
    defaultValues: {
      t: v?.t ?? '',
      a: v?.a ?? '',
      ty: v?.ty || 'Canción',
      st: String(v?.st ?? 0),
      r: String(v?.r ?? 0),
      g: v?.g ?? '',
      l: v?.l ?? '',
      nt: v?.nt ?? '',
    },
    onSubmit: ({ value }) =>
      cambiar(
        {
          [actual?.id ?? nuevoId()]: {
            kind: 'disco',
            t: value.t.trim(),
            a: value.a.trim(),
            ty: value.ty,
            st: Number(value.st),
            r: Number(value.r),
            g: value.g.trim(),
            l: enlaceSeguro(value.l),
            nt: value.nt.trim(),
          },
        },
        'Guardado',
      ),
  });
  if (id && !actual) return null;
  return (
    <Formulario
      titulo={actual ? 'Editar música' : 'Añadir música'}
      onEnviar={() => void form.handleSubmit()}
      onEliminar={actual && (() => cambiar({ [actual.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Título"
            required
            pattern={ALGO_ESCRITO}
            maxLength={100}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="a">
        {(c) => <Campo etiqueta="Artista" maxLength={80} valor={c.state.value} onCambiar={c.handleChange} />}
      </form.Field>
      <form.Field name="ty">
        {(c) => (
          <Eleccion etiqueta="Tipo" valor={c.state.value} opciones={clases} onCambiar={c.handleChange} />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="st">
            {(c) => (
              <Selector
                etiqueta="Estado"
                valor={c.state.value}
                opciones={estados}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="r">
            {(c) => (
              <Selector etiqueta="Nota" valor={c.state.value} opciones={notas} onCambiar={c.handleChange} />
            )}
          </form.Field>
        </div>
      </div>
      <form.Field name="g">
        {(c) => <Campo etiqueta="Género" maxLength={30} valor={c.state.value} onCambiar={c.handleChange} />}
      </form.Field>
      <form.Field name="l">
        {(c) => (
          <CampoEnlace
            etiqueta="Enlace (Spotify, YouTube…)"
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="nt">
        {(c) => (
          <Area
            etiqueta="Qué te hizo sentir"
            rows={2}
            maxLength={5000}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
