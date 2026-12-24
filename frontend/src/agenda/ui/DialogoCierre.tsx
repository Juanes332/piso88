import { useForm } from '@tanstack/react-form';
import { type Dia, sumar } from '@/compartido/fechas';
import { Area, Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { Vacio } from '@/compartido/ui/piezas';
import { useCambiar, usePiso } from '@/piso/consultas';
import { esTarea } from '../dominio';
import { idCierre } from './cierre';

const POSPONER = 'posponer';
const SOLTAR = 'soltar';

export function DialogoCierre({ lunes }: { lunes: Dia }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const cierre = piso.buscar('cierre', idCierre(lunes));
  const pendientes = piso.item.filter((e) => esTarea(e) && !e.ok && e.d >= lunes && e.d <= sumar(lunes, 6));
  const destinos: Record<string, string> = {};
  const form = useForm({
    defaultValues: { bien: cierre?.bien ?? '', foco: cierre?.foco ?? '', destinos },
    onSubmit: ({ value }) => {
      const movidas = pendientes.flatMap(({ id }): [string, { d: Dia } | null][] => {
        const destino = value.destinos[id] ?? POSPONER;
        if (destino === POSPONER) return [[id, { d: sumar(lunes, 7) }]];
        return destino === SOLTAR ? [[id, null]] : [];
      });
      cambiar(
        {
          [idCierre(lunes)]: {
            kind: 'cierre',
            d: lunes,
            bien: value.bien.trim(),
            foco: value.foco.trim(),
          },
          ...Object.fromEntries(movidas),
        },
        'Semana cerrada',
      );
    },
  });
  return (
    <Formulario
      titulo="Cierre de la semana"
      enviar="Cerrar la semana"
      onEnviar={() => void form.handleSubmit()}
    >
      <form.Field name="bien">
        {(c) => (
          <Area
            etiqueta="¿Qué salió bien?"
            rows={2}
            maxLength={10_000}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="destinos">
        {(c) => (
          <fieldset className="limpio">
            <legend>¿Qué puede esperar?</legend>
            {pendientes.map((e) => (
              <div key={e.id} className="row pendiente">
                <span className="g">{e.t}</span>
                <select
                  aria-label={e.t}
                  value={c.state.value[e.id] ?? POSPONER}
                  onChange={(ev) => c.handleChange({ ...c.state.value, [e.id]: ev.target.value })}
                >
                  <option value={POSPONER}>Próxima semana</option>
                  <option value="dejar">Dejarla</option>
                  <option value={SOLTAR}>Soltarla</option>
                </select>
              </div>
            ))}
            {pendientes.length === 0 && <Vacio>No queda nada pendiente.</Vacio>}
          </fieldset>
        )}
      </form.Field>
      <form.Field name="foco">
        {(c) => (
          <Campo
            etiqueta="Una cosa para la próxima"
            maxLength={80}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
    </Formulario>
  );
}
