import { createContext, type ReactNode, use, useEffect, useMemo, useRef, useState } from 'react';

interface Dialogos {
  /** Abre un diálogo, que reemplaza al que hubiera. Pasa un <Dialogo> o un componente que lo pinte. */
  abrir(dialogo: ReactNode): void;
  cerrar(): void;
}
const Contexto = createContext<Dialogos | null>(null);
export function useDialogos(): Dialogos {
  const d = use(Contexto);
  if (!d) throw new Error('Falta ProveerDialogos');
  return d;
}

export function ProveerDialogos({ children }: { children: ReactNode }) {
  const [actual, setActual] = useState<{ id: number; nodo: ReactNode } | null>(null);
  const dialogos = useMemo<Dialogos>(() => {
    let id = 0;
    return { abrir: (nodo) => setActual({ id: ++id, nodo }), cerrar: () => setActual(null) };
  }, []);
  return (
    <Contexto value={dialogos}>
      {children}
      {actual && <div key={actual.id}>{actual.nodo}</div>}
    </Contexto>
  );
}

/** Ventana modal con título. Para formularios usa <Formulario>. */
export function Dialogo({ titulo, children }: { titulo: string; children: ReactNode }) {
  const { cerrar } = useDialogos();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={cerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrar();
      }}
    >
      <div className="stackg" style={{ gap: 14 }}>
        <div className="row sp">
          <h2>{titulo}</h2>
          <button type="button" className="b2" onClick={cerrar}>
            Cerrar
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

interface PropsFormulario {
  titulo: string;
  enviar?: string;
  ocupado?: boolean;
  /** Guarda. El diálogo se cierra solo salvo que devuelva false. */
  onEnviar: () => void | false;
  /** Si existe, muestra «Eliminar». */
  onEliminar?: () => void;
  children: ReactNode;
}
export function Formulario({
  titulo,
  enviar = 'Guardar',
  ocupado,
  onEnviar,
  onEliminar,
  children,
}: PropsFormulario) {
  const { cerrar } = useDialogos();
  return (
    <Dialogo titulo={titulo}>
      <form
        className="stackg"
        style={{ gap: 14 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (onEnviar() !== false) cerrar();
        }}
      >
        {children}
        <div className="row">
          <button className="b g" disabled={ocupado}>
            {enviar}
          </button>
          {onEliminar && (
            <button
              type="button"
              className="b2"
              onClick={() => {
                onEliminar();
                cerrar();
              }}
            >
              Eliminar
            </button>
          )}
        </div>
      </form>
    </Dialogo>
  );
}
