import { useState } from 'react';
import { type CapturaDeAgenda, entender, esDeAgenda } from '@/captura/dominio';
import { formatoDia, hoy, mayuscula } from '@/compartido/fechas';
import { useCambiar } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { prioridades, repeticiones } from '../dominio';

/** Aquí todo es una tarea: una frase que en otro sitio sería un gasto se guarda tal cual. */
function entenderTarea(frase: string): CapturaDeAgenda | null {
  const c = entender(frase);
  if (!c || esDeAgenda(c)) return c;
  return {
    tipo: 'tarea',
    texto: mayuscula(frase.trim()),
    dia: hoy(),
    conFecha: false,
    hora: '',
    prioridad: 0,
    etiquetas: [],
    repite: '',
  };
}
const describir = (c: CapturaDeAgenda) =>
  [
    c.texto,
    c.conFecha
      ? formatoDia(c.dia, { weekday: 'long', day: 'numeric', month: 'short' }).toLowerCase()
      : 'sin fecha',
    c.hora,
    c.prioridad > 0 && `prioridad ${prioridades[c.prioridad]?.toLowerCase()}`,
    ...c.etiquetas.map((x) => `#${x}`),
    c.repite && repeticiones[c.repite].toLowerCase(),
  ]
    .filter(Boolean)
    .join(', ');

/** Añade una tarea a `lista` a partir de una frase. */
export function CapturaTarea({ lista }: { lista: string }) {
  const cambiar = useCambiar();
  const [frase, setFrase] = useState('');
  const c = entenderTarea(frase);
  return (
    <form
      className="card stackg captura"
      onSubmit={(e) => {
        e.preventDefault();
        if (!c) return;
        setFrase('');
        cambiar(
          {
            [nuevoId()]: {
              kind: 'item',
              type: 'tarea',
              t: c.texto,
              d: c.conFecha ? c.dia : '',
              h: c.hora,
              min: 60,
              pr: c.prioridad,
              tags: c.etiquetas,
              rep: c.repite,
              li: lista,
            },
          },
          'Tarea añadida',
        );
      }}
    >
      <div className="row">
        <input
          className="g"
          autoComplete="off"
          aria-label="Tarea rápida"
          placeholder="Pagar la luz el viernes !alta #casa"
          maxLength={400}
          value={frase}
          onChange={(e) => setFrase(e.target.value)}
        />
        <button className="b">Añadir</button>
      </div>
      <p className="sm mut" aria-live="polite">
        {c ? describir(c) : 'Entiende fechas, «!alta», «#etiqueta» y «cada semana».'}
      </p>
    </form>
  );
}
