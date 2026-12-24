import { useForm } from '@tanstack/react-form';
import { Campo } from '@/compartido/ui/campos';
import { Formulario } from '@/compartido/ui/Dialogo';
import { usePiso } from '@/piso/consultas';
import { useLeer } from './useLeer';

/** «Voy en…»: anota por qué página va un libro. */
export function EditorPagina({ id, onAvanzar }: { id: string; onAvanzar: () => void }) {
  const { piso } = usePiso();
  const leer = useLeer();
  const libro = piso.buscar('libro', id);
  const form = useForm({ defaultValues: { pagina: String(libro?.r ?? 0) } });
  if (!libro) return null;
  return (
    <Formulario
      titulo={libro.t}
      onEnviar={() => {
        const paginas = Number(form.state.values.pagina) - libro.r;
        if (!paginas) return;
        leer(libro, paginas);
        onAvanzar();
      }}
    >
      <form.Field name="pagina">
        {(c) => (
          <Campo
            etiqueta={`¿En qué página vas? (de ${libro.p})`}
            valor={c.state.value}
            onCambiar={c.handleChange}
            type="number"
            min={0}
            max={libro.p}
            required
          />
        )}
      </form.Field>
    </Formulario>
  );
}
