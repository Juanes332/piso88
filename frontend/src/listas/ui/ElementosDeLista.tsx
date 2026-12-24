import { useRef, useState } from 'react';
import { useCambiar } from '@/piso/consultas';
import { alternar, anadir, type Elemento, type Lista, pendientes } from '../dominio';
import './estilos.css';

/** Los elementos no tienen id: los distingue su texto y, si se repite, cuántas veces ha salido. */
function conClave(its: readonly Elemento[]) {
  const vistos = new Map<string, number>();
  return its.map((x) => {
    const n = vistos.get(x.t) ?? 0;
    vistos.set(x.t, n + 1);
    return { ...x, clave: `${n}:${x.t}` };
  });
}

/** Lo que hay en una lista, para marcar, añadir y limpiar. */
export function ElementosDeLista({ lista: { id, t, its } }: { lista: Lista }) {
  const cambiar = useCambiar();
  const [texto, setTexto] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  return (
    <div className="elementos">
      {conClave(its).map((x, n) => (
        <button
          key={x.clave}
          type="button"
          className="sb"
          aria-pressed={x.ok}
          onClick={() => cambiar({ [id]: { its: alternar(its, n) } })}
        >
          {x.t}
        </button>
      ))}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const nuevos = anadir(its, texto);
          if (nuevos.length === its.length) return;
          cambiar({ [id]: { its: nuevos } });
          setTexto('');
          campo.current?.focus();
        }}
      >
        <input
          ref={campo}
          className="g"
          autoComplete="off"
          aria-label={`Añadir a ${t}`}
          placeholder="Añadir"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button className="b2">Añadir</button>
      </form>
      {its.some((x) => x.ok) && (
        <button
          type="button"
          className="mut limpiar"
          onClick={() => cambiar({ [id]: { its: pendientes(its) } }, 'Lista limpia')}
        >
          Quitar lo marcado
        </button>
      )}
    </div>
  );
}
