import { useDialogos } from '@/compartido/ui/Dialogo';
import { Titulo, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { DaleUnAno } from './DaleUnAno';
import { EditorMeta } from './EditorMeta';
import './estilos.css';
import { Logros } from './Logros';
import { TarjetaMeta } from './TarjetaMeta';

export function PaginaMetas() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  return (
    <div className="page stackg">
      <div className="row sp">
        <Titulo objeto="metas">Metas</Titulo>
        <button type="button" className="b2" onClick={() => abrir(<EditorMeta />)}>
          Añadir meta
        </button>
      </div>
      <div className="mg">
        {piso.meta.map((m) => (
          <TarjetaMeta key={m.id} meta={m} />
        ))}
        {!piso.meta.length && <Vacio>¿Qué querías hacer este año? Ponlo aquí con un primer paso.</Vacio>}
      </div>
      <DaleUnAno />
      <Logros />
    </div>
  );
}
