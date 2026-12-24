import { plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Foto } from '@/compartido/ui/Foto';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { paisaje } from '@/pixel/dibujos.js';
import type { Meta } from '../dominio';
import { EditorMeta } from './EditorMeta';

export function TarjetaMeta({ meta }: { meta: Meta }) {
  const cambiar = useCambiar();
  const { abrir } = useDialogos();
  const editar = () => abrir(<EditorMeta id={meta.id} />);
  const darPaso = () => {
    rafaga();
    cambiar({ [meta.id]: { x: '', k: meta.k + 1 } }, 'Un paso más cerca. ¿Cuál sigue?');
  };
  return (
    <article className="mt">
      {meta.ph ? <Foto id={meta.ph} /> : <Arte className="paisaje" de={paisaje(meta.e)} />}
      <div>
        <div className="row sp">
          <h3>{meta.t}</h3>
          <button type="button" className="mut" aria-label={`Editar ${meta.t}`} onClick={editar}>
            Editar
          </button>
        </div>
        {meta.x ? (
          <div className="nx">
            <button type="button" className="ck" aria-label={`Hecho: ${meta.x}`} onClick={darPaso} />
            <span>{meta.x}</span>
          </div>
        ) : (
          <button type="button" className="b2" onClick={editar}>
            Poner el siguiente paso
          </button>
        )}
        <span className="sm mut">{plural(meta.k, 'paso dado', 'pasos dados')}</span>
      </div>
    </article>
  );
}
