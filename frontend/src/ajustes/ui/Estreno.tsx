import { useForm } from '@tanstack/react-form';
import { avisar } from '@/compartido/avisos';
import { Campo, Selector } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { leerMonto, monedaLocal } from '@/finanzas/dominio';
import { paraEmpezar } from '@/habitos/dominio';
import { useEstrenar } from '@/piso/consultas';
import { ID_AJUSTES } from '@/piso/dominio';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';
import { nuevoId } from '@/registros/dominio';
import { opcionesMoneda } from './Ajustes';

export function Estreno() {
  const estrenar = useEstrenar();
  const form = useForm({
    defaultValues: {
      nombre: '',
      moneda: monedaLocal() as string,
      presupuesto: '',
      habitos: paraEmpezar.slice(0, 3).map(([n]) => n),
    },
    onSubmit: ({ value: v }) => {
      const elegidos = paraEmpezar.filter(([n]) => v.habitos.includes(n));
      estrenar({
        [ID_AJUSTES]: {
          kind: 'cfg',
          name: v.nombre.trim(),
          cur: v.moneda,
          budget: leerMonto(v.presupuesto),
          amb: 'auto',
          acc: 'Coral',
        },
        ...Object.fromEntries(
          elegidos.map(([n, c, g, u], o) => [nuevoId(`h${o}`), { kind: 'hab', n, c, g, u, o }]),
        ),
      });
      avisar('Tu planner está listo');
      scrollTo(0, 0);
    },
  });
  return (
    <Formulario
      titulo="Tu apartamento, desde cero"
      enviar="Empezar"
      onEnviar={() => void form.handleSubmit()}
    >
      <p>Elige con qué hábitos arrancar. Dos o tres bastan, y siempre puedes cambiarlos.</p>
      <form.Field name="nombre">
        {(c) => (
          <Campo
            etiqueta="Tu nombre (opcional)"
            maxLength={30}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="habitos">
        {(c) => (
          <div className="pick">
            {paraEmpezar.map(([n, b]) => (
              <label key={n}>
                <input
                  type="checkbox"
                  checked={c.state.value.includes(n)}
                  onChange={(e) =>
                    c.handleChange((v) => (e.target.checked ? [...v, n] : v.filter((x) => x !== n)))
                  }
                />
                <Arte de={bot(b)} />
                {n}
              </label>
            ))}
          </div>
        )}
      </form.Field>
      <div className="row">
        <div className="g">
          <form.Field name="moneda">
            {(c) => (
              <Selector
                etiqueta="Moneda"
                valor={c.state.value}
                opciones={opcionesMoneda}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
        <div className="g">
          <form.Field name="presupuesto">
            {(c) => (
              <Campo
                etiqueta="Presupuesto mensual"
                inputMode="decimal"
                placeholder="Opcional"
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
      </div>
    </Formulario>
  );
}
