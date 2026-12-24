import { useForm } from '@tanstack/react-form';
import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { useEntrar } from '../consultas';
import { MIN_CLAVE } from '../dominio';

export function Entrada({ destino }: { destino: string }) {
  const [nueva, setNueva] = useState(false);
  const entrar = useEntrar();
  const router = useRouter();
  const form = useForm({
    defaultValues: { email: '', clave: '' },
    onSubmit: async ({ value }) => {
      try {
        await entrar.mutateAsync({ ...value, nueva });
      } catch {
        return; // El motivo ya se muestra en el formulario.
      }
      router.history.replace(destino);
    },
  });
  const cambiar = (v: boolean) => {
    setNueva(v);
    entrar.reset();
  };
  return (
    <main className="portal">
      <form
        className="card stackg"
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
      >
        <h1>Piso 88</h1>
        <div className="chips" role="group" aria-label="Acceso">
          <button type="button" aria-pressed={!nueva} onClick={() => cambiar(false)}>
            Ya vivo aquí
          </button>
          <button type="button" aria-pressed={nueva} onClick={() => cambiar(true)}>
            Quiero mudarme
          </button>
        </div>
        <form.Field name="email">
          {(c) => (
            <label>
              Correo
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                value={c.state.value}
                onChange={(e) => c.handleChange(e.target.value)}
              />
            </label>
          )}
        </form.Field>
        <form.Field name="clave">
          {(c) => (
            <label>
              Contraseña
              <input
                type="password"
                name="clave"
                autoComplete={nueva ? 'new-password' : 'current-password'}
                required
                minLength={nueva ? MIN_CLAVE : undefined}
                maxLength={100}
                value={c.state.value}
                onChange={(e) => c.handleChange(e.target.value)}
              />
              {nueva && <span className="sm mut">{MIN_CLAVE} caracteres o más.</span>}
            </label>
          )}
        </form.Field>
        {entrar.error && <p role="alert">{entrar.error.message}</p>}
        <button className="b" disabled={entrar.isPending}>
          {entrar.isPending ? 'Abriendo…' : nueva ? 'Crear mi piso' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
