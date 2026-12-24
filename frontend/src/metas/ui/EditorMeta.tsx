import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { mayuscula } from '@/compartido/fechas';
import { Campo, Eleccion } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { CampoFoto } from '@/compartido/ui/Foto';
import { useCambiar, usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { paisaje } from '@/pixel/dibujos.js';
import { nuevoId } from '@/registros/dominio';
import { type Meta, paisajes } from '../dominio';

const imagenes = paisajes.map(
  (e) =>
    [
      e,
      <span key={e}>
        <Arte de={paisaje(e)} />
        {mayuscula(e)}
      </span>,
    ] as const,
);
const valoresDe = (m: Partial<Meta>) => ({
  t: m.t ?? '',
  x: m.x ?? '',
  e: m.e ?? 'playa',
  ph: m.ph ?? '',
});

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorMeta({ id, inicial = {} }: { id?: string; inicial?: Partial<Meta> }) {
  const { piso, esEjemplo } = usePiso();
  const cambiar = useCambiar();
  const [ocupado, setOcupado] = useState(false);
  const previa = id ? piso.buscar('meta', id) : undefined;
  const form = useForm({ defaultValues: valoresDe(previa ?? inicial) });
  if (id && !previa) return null;
  const guardar = () => {
    const { t, x, e, ph } = form.state.values;
    cambiar({ [id ?? nuevoId()]: { kind: 'meta', t: t.trim(), x: x.trim(), e, ph } }, 'Guardado');
  };
  return (
    <Formulario
      titulo={previa ? 'Editar meta' : 'Nueva meta'}
      ocupado={ocupado}
      onEnviar={guardar}
      onEliminar={previa && (() => cambiar({ [previa.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Qué quieres"
            valor={c.state.value}
            onCambiar={c.handleChange}
            required
            pattern=".*\S.*"
            maxLength={80}
          />
        )}
      </form.Field>
      <form.Field name="x">
        {(c) => (
          <Campo
            etiqueta="El siguiente paso"
            valor={c.state.value}
            onCambiar={c.handleChange}
            maxLength={80}
            placeholder="Algo pequeño que puedas hacer ya"
          />
        )}
      </form.Field>
      <form.Field name="e">
        {(c) => (
          <Eleccion etiqueta="Imagen" valor={c.state.value} opciones={imagenes} onCambiar={c.handleChange} />
        )}
      </form.Field>
      {!esEjemplo && (
        <form.Field name="ph">
          {(c) => <CampoFoto valor={c.state.value} onCambiar={c.handleChange} onOcupado={setOcupado} />}
        </form.Field>
      )}
    </Formulario>
  );
}
