import { useForm } from '@tanstack/react-form';
import { useRef } from 'react';
import { avisar } from '@/compartido/avisos';
import { hoy } from '@/compartido/fechas';
import { Dibujo } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar } from '@/piso/consultas';
import { nuevoId } from '@/registros/dominio';
import { type Categoria, categorias, colorCategoria, leerMonto } from '../dominio';
import { campoMonto } from './monto';

const inicial: Categoria = 'Comida';

export function RegistroRapido() {
  const cambiar = useCambiar();
  const cuanto = useRef<HTMLInputElement>(null);
  const form = useForm({ defaultValues: { c: inicial, n: '', s: '' } });
  const anotar = () => {
    const { c, s, n: escrito } = form.state.values;
    const n = leerMonto(escrito);
    if (!n) return avisar('Escribe una cantidad');
    cambiar({ [nuevoId('g')]: { kind: 'gasto', d: hoy(), c, n, s: s.trim() } }, 'Anotado');
    rafaga('coin', 20);
    // La categoría se queda para anotar varios seguidos.
    form.setFieldValue('n', '');
    form.setFieldValue('s', '');
  };
  return (
    <form
      className="card stackg"
      onSubmit={(e) => {
        e.preventDefault();
        anotar();
      }}
    >
      <h2>Anotar un gasto o ingreso</h2>
      <form.Field name="c">
        {(campo) => (
          <div id="cgs" role="group" aria-label="Categoría">
            {categorias.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === campo.state.value}
                onClick={() => {
                  campo.handleChange(c);
                  cuanto.current?.focus();
                }}
              >
                <i style={{ background: colorCategoria[c] }}>
                  <Dibujo de={c} />
                </i>
                {c}
              </button>
            ))}
          </div>
        )}
      </form.Field>
      <div className="row">
        <form.Field name="n">
          {(c) => (
            <input
              {...campoMonto}
              ref={cuanto}
              className="g"
              placeholder="Cuánto"
              aria-label="Cuánto"
              required
              value={c.state.value}
              onChange={(e) => c.handleChange(e.target.value)}
            />
          )}
        </form.Field>
      </div>
      <div className="row">
        <form.Field name="s">
          {(c) => (
            <input
              className="g"
              placeholder="En qué"
              aria-label="En qué"
              maxLength={200}
              value={c.state.value}
              onChange={(e) => c.handleChange(e.target.value)}
            />
          )}
        </form.Field>
        <button className="b">Anotar</button>
      </div>
    </form>
  );
}
