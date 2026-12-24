import { useForm } from '@tanstack/react-form';
import type { Dia } from '@/compartido/fechas';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { idJornada } from '@/diario/dominio';
import { useCambiar, usePiso } from '@/piso/consultas';
import { enlaceSeguro } from '../enlaces';
import { ALGO_ESCRITO, CampoEnlace } from './campos';
import { Enlace } from './piezas';

export function EditorCancionDelDia({ dia }: { dia: Dia }) {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const so = piso.jornada(dia).so;
  const form = useForm({
    defaultValues: { t: so?.t ?? '', a: so?.a ?? '', l: so?.l ?? '' },
    onSubmit: ({ value }) =>
      cambiar(
        {
          [idJornada(dia)]: {
            kind: 'dia',
            d: dia,
            so: { t: value.t.trim(), a: value.a.trim(), l: enlaceSeguro(value.l) },
          },
        },
        'Guardado',
      ),
  });
  return (
    <Formulario titulo="La canción del día" onEnviar={() => void form.handleSubmit()}>
      <form.Field name="t">
        {(c) => (
          <Campo
            etiqueta="Canción"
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
      <form.Field name="l">
        {(c) => <CampoEnlace etiqueta="Enlace (opcional)" valor={c.state.value} onCambiar={c.handleChange} />}
      </form.Field>
      {so && <Enlace a={so.l} />}
    </Formulario>
  );
}
