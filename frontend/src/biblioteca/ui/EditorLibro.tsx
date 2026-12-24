import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { hoy } from '@/compartido/fechas';
import { Area, Campo, Eleccion, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { CampoFoto } from '@/compartido/ui/Foto';
import { useCambiar, usePiso } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { type EstadoLibro, estadosLibro, type Libro } from '../dominio';
import { estadoDe } from '../reglas';
import { lomos } from './colores';

const estados = (['quiero', 'leyendo', 'fin', 'pausa'] as const).map((e) => [e, estadosLibro[e]] as const);
const notas = [0, 1, 2, 3, 4, 5].map((n) => [String(n), n ? '★'.repeat(n) : 'Sin nota'] as const);
const colores = lomos.map((c, i) => [String(i), <i key={c} style={{ background: c }} />] as const);

function valoresDe(libro: Partial<Libro>, estado: EstadoLibro, color: number) {
  return {
    t: libro.t ?? '',
    a: libro.a ?? '',
    st: estado,
    p: String(libro.p ?? 300),
    r: String(libro.r ?? 0),
    ra: String(libro.ra ?? 0),
    g: libro.g ?? '',
    c: String(libro.c ?? color),
    ph: libro.ph ?? '',
    ci: libro.ci ?? '',
    nt: libro.nt ?? '',
  };
}

/** Marcarlo terminado completa sus páginas, y completar sus páginas lo termina. */
function parcheDe(v: ReturnType<typeof valoresDe>, previo: Libro | undefined) {
  const p = Number(v.p) || 1;
  const r = v.st === 'fin' ? p : Math.min(p, Number(v.r) || 0);
  const terminado = r >= p;
  return {
    kind: 'libro',
    t: v.t.trim(),
    a: v.a.trim(),
    p,
    r,
    st: terminado ? 'fin' : v.st,
    ra: Number(v.ra),
    g: v.g.trim(),
    c: Number(v.c),
    ph: v.ph,
    ci: v.ci,
    nt: v.nt.trim(),
    end: terminado ? previo?.end || hoy() : null,
    u: previo?.u || Date.now(),
  };
}

/** Sin `id` crea uno nuevo, con los valores de `inicial`. */
export function EditorLibro({ id, inicial = {} }: { id?: string; inicial?: Partial<Libro> }) {
  const { piso, esEjemplo } = usePiso();
  const cambiar = useCambiar();
  const [ocupado, setOcupado] = useState(false);
  const previo = id ? piso.buscar('libro', id) : undefined;
  const form = useForm({
    defaultValues: valoresDe(
      previo ?? inicial,
      previo ? estadoDe(previo) : (inicial.st ?? 'quiero'),
      piso.libro.length % lomos.length,
    ),
  });
  if (id && !previo) return null;
  return (
    <Formulario
      titulo={previo ? 'Editar libro' : 'Añadir libro'}
      ocupado={ocupado}
      onEnviar={() => cambiar({ [id ?? nuevoId()]: parcheDe(form.state.values, previo) }, 'Guardado')}
      onEliminar={previo && (() => cambiar({ [previo.id]: null }, 'Eliminado'))}
    >
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Título"
            valor={c.state.value}
            onCambiar={c.handleChange}
            required
            pattern=".*\S.*"
            maxLength={90}
          />
        )}
      </form.Field>
      <form.Field name="a">
        {(c) => <Campo etiqueta="Autor" valor={c.state.value} onCambiar={c.handleChange} maxLength={60} />}
      </form.Field>
      <form.Field name="st">
        {(c) => (
          <Eleccion etiqueta="Estado" valor={c.state.value} opciones={estados} onCambiar={c.handleChange} />
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="p">
            {(c) => (
              <Campo
                etiqueta="Páginas"
                valor={c.state.value}
                onCambiar={c.handleChange}
                type="number"
                min={1}
                max={9999}
                required
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="r">
            {(c) => (
              <Campo
                etiqueta="Leídas"
                valor={c.state.value}
                onCambiar={c.handleChange}
                type="number"
                min={0}
                max={9999}
              />
            )}
          </form.Field>
        </div>
      </div>
      <div className="row">
        <div className="g">
          <form.Field name="ra">
            {(c) => (
              <Selector
                etiqueta="Calificación"
                valor={c.state.value}
                opciones={notas}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="g">
            {(c) => (
              <Campo etiqueta="Género" valor={c.state.value} onCambiar={c.handleChange} maxLength={30} />
            )}
          </form.Field>
        </div>
      </div>
      <form.Field name="c">
        {(c) => (
          <Eleccion etiqueta="Color" valor={c.state.value} opciones={colores} onCambiar={c.handleChange} />
        )}
      </form.Field>
      {!esEjemplo && (
        <form.Field name="ph">
          {(c) => <CampoFoto valor={c.state.value} onCambiar={c.handleChange} onOcupado={setOcupado} />}
        </form.Field>
      )}
      <form.Field name="ci">
        {(c) => (
          <Area
            etiqueta="Frases favoritas, una por línea"
            valor={c.state.value}
            onCambiar={c.handleChange}
            maxLength={50_000}
          />
        )}
      </form.Field>
      <form.Field name="nt">
        {(c) => (
          <Area
            etiqueta="Qué te pareció"
            valor={c.state.value}
            onCambiar={c.handleChange}
            rows={2}
            maxLength={50_000}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
