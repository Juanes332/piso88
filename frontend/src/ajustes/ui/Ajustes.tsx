import { useForm } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { useSalir } from '@/acceso/consultas';
import { CambiarClave } from '@/acceso/ui/CambiarClave';
import { avisar } from '@/compartido/avisos';
import { Fallo } from '@/compartido/fallo';
import { hoy } from '@/compartido/fechas';
import { Campo, Eleccion, Selector } from '@/compartido/ui/campos';
import { Formulario, useDialogos } from '@/compartido/ui/Dialogo';
import { leerMonto, monedaLocal, monedas } from '@/finanzas/dominio';
import { useCambiar, usePiso } from '@/piso/consultas';
import { ID_AJUSTES } from '@/piso/dominio';
import { usePuertos } from '@/puertos';
import { agendaEnCsv, hacerCopia, leerCopia } from '../copias';
import { type Acento, acentos, type Ambiente, ambientes } from '../dominio';

const rutaPiso = getRouteApi('/_piso');
const claves = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];
export const opcionesMoneda = monedas.map((m) => [m, m] as const);

function descargar(nombre: string, texto: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function Ajustes() {
  const { piso, esEjemplo } = usePiso();
  const cambiar = useCambiar();
  const { abrir } = useDialogos();
  const { persona } = rutaPiso.useRouteContext();
  const a = piso.ajustes;
  const form = useForm({
    defaultValues: {
      nombre: a.name,
      moneda: a.cur,
      presupuesto: a.budget ? String(a.budget) : '',
      ambiente: a.amb,
      acento: a.acc,
    },
    onSubmit: ({ value: v }) =>
      cambiar(
        {
          [ID_AJUSTES]: {
            kind: 'cfg',
            name: v.nombre.trim(),
            cur: v.moneda,
            budget: leerMonto(v.presupuesto),
            amb: v.ambiente,
            acc: v.acento,
          },
        },
        'Guardado',
      ),
  });
  return (
    <Formulario titulo="Ajustes" onEnviar={() => void form.handleSubmit()}>
      <form.Field name="nombre">
        {(c) => (
          <Campo etiqueta="Tu nombre" maxLength={30} valor={c.state.value} onCambiar={c.handleChange} />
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
                valor={c.state.value}
                onCambiar={c.handleChange}
              />
            )}
          </form.Field>
        </div>
      </div>
      <form.Field name="ambiente">
        {(c) => (
          <Selector<Ambiente>
            etiqueta="Hora de la ciudad"
            valor={c.state.value}
            opciones={claves(ambientes).map((k) => [k, ambientes[k]])}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="acento">
        {(c) => (
          <Eleccion<Acento>
            etiqueta="Color de acento"
            valor={c.state.value}
            opciones={claves(acentos).map((k) => [
              k,
              <>
                <i style={{ background: acentos[k] }} />
                {k}
              </>,
            ])}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <p className="sm mut">
        {esEjemplo
          ? 'Datos de ejemplo: estos cambios no se guardan.'
          : 'Tus datos se guardan en tu cuenta y te siguen a otros dispositivos.'}
      </p>
      <Copias />
      <h3>Tu cuenta</h3>
      <p className="sm">{persona.email}</p>
      <div className="row wrap">
        <button type="button" className="b2" onClick={() => abrir(<CambiarClave />)}>
          Cambiar contraseña
        </button>
        <Salir />
      </div>
    </Formulario>
  );
}

function Salir() {
  const salir = useSalir();
  const { cola } = usePuertos();
  return (
    <button
      type="button"
      className="b2"
      disabled={salir.isPending}
      onClick={() => {
        if (cola.pendientes().length) avisar('Hay cambios guardándose. Prueba en un momento.');
        else salir.mutate(undefined, { onError: (e) => avisar(e.message) });
      }}
    >
      Cerrar sesión
    </button>
  );
}

function Copias() {
  const { piso, crudos, esEjemplo } = usePiso();
  const { almacen } = usePuertos();
  const { cerrar } = useDialogos();
  const qc = useQueryClient();
  const recuperar = useMutation({
    mutationFn: async (archivo: File) => {
      const actuales = esEjemplo ? {} : crudos;
      let cambios;
      try {
        cambios = leerCopia(await archivo.text(), actuales);
      } catch {
        throw new Fallo('copia', 'Ese archivo no es una copia de Piso 88');
      }
      const n = Object.keys(cambios).length;
      // Sin ajustes, el piso seguiría mostrando el ejemplo.
      if (esEjemplo && !(ID_AJUSTES in cambios))
        cambios = { ...cambios, [ID_AJUSTES]: { kind: 'cfg', cur: monedaLocal() } };
      if (Object.keys(cambios).length) await almacen.aplicar([cambios]);
      return n;
    },
    onSuccess: async (n) => {
      await qc.invalidateQueries();
      cerrar();
      avisar(`${n} elementos recuperados`);
    },
    onError: (e) => avisar(e.message),
  });
  return (
    <div className="row wrap">
      <button
        type="button"
        className="b2"
        onClick={() => descargar(`piso88-${hoy()}.json`, hacerCopia(crudos), 'application/json')}
      >
        Copia completa
      </button>
      <button
        type="button"
        className="b2"
        onClick={() => descargar(`piso88-${hoy()}.csv`, agendaEnCsv(piso.item), 'text/csv')}
      >
        Tareas en CSV
      </button>
      <label className="b2 archivo">
        {recuperar.isPending ? 'Recuperando…' : 'Recuperar una copia'}
        <input
          type="file"
          accept=".json"
          disabled={recuperar.isPending}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) recuperar.mutate(f);
          }}
        />
      </label>
    </div>
  );
}
