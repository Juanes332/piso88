import { useDialogos } from '@/compartido/ui/Dialogo';
import { Titulo, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { EditorLista } from './EditorLista';
import { ElementosDeLista } from './ElementosDeLista';

export function PaginaListas() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  return (
    <div className="page stackg">
      <div className="row sp">
        <Titulo objeto="listas">Listas</Titulo>
        <button type="button" className="b" onClick={() => abrir(<EditorLista />)}>
          Nueva lista
        </button>
      </div>
      <div id="lss" className="two">
        {piso.chk.map((l) => (
          <section key={l.id} className="card">
            <div className="row sp">
              <h2>{l.t}</h2>
              <button
                type="button"
                className="mut editar"
                aria-label={`Editar ${l.t}`}
                onClick={() => abrir(<EditorLista id={l.id} />)}
              >
                Editar
              </button>
            </div>
            <ElementosDeLista lista={l} />
          </section>
        ))}
        {piso.chk.length === 0 && (
          <Vacio>Películas, regalos, maletas, libros por leer. Crea la primera.</Vacio>
        )}
      </div>
    </div>
  );
}
