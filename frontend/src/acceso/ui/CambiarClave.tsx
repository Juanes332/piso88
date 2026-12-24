import { useForm } from '@tanstack/react-form';
import { avisar } from '@/compartido/avisos';
import { Campo } from '@/compartido/ui/campos';
import { Formulario, useDialogos } from '@/compartido/ui/Dialogo';
import { useCambiarClave } from '../consultas';
import { MIN_CLAVE } from '../dominio';

export function CambiarClave() {
  const { cerrar } = useDialogos();
  const cambiar = useCambiarClave();
  const form = useForm({
    defaultValues: { actual: '', nueva: '' },
    onSubmit: ({ value }) =>
      cambiar.mutate(value, {
        onSuccess: () => {
          cerrar();
          avisar('Contraseña cambiada. Se cerraron tus otras sesiones.');
        },
      }),
  });
  return (
    <Formulario
      titulo="Cambiar contraseña"
      ocupado={cambiar.isPending}
      onEnviar={() => {
        void form.handleSubmit();
        return false;
      }}
    >
      <form.Field name="actual">
        {(c) => (
          <Campo
            etiqueta="Contraseña actual"
            type="password"
            autoComplete="current-password"
            required
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      <form.Field name="nueva">
        {(c) => (
          <Campo
            etiqueta={`Contraseña nueva (${MIN_CLAVE} caracteres o más)`}
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_CLAVE}
            maxLength={100}
            valor={c.state.value}
            onCambiar={c.handleChange}
          />
        )}
      </form.Field>
      {cambiar.error && <p role="alert">{cambiar.error.message}</p>}
    </Formulario>
  );
}
