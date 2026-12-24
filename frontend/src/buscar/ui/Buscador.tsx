import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { EditorEntrada } from '@/agenda/ui/EditorEntrada';
import { EditorLibro } from '@/biblioteca/ui/EditorLibro';
import { formatoDia } from '@/compartido/fechas';
import { Campo } from '@/compartido/ui/campos';
import { Dialogo, useDialogos } from '@/compartido/ui/Dialogo';
import { Vacio } from '@/compartido/ui/piezas';
import { EditorNota } from '@/diario/ui/EditorNota';
import { EditorMovimiento } from '@/finanzas/ui/EditorMovimiento';
import { EditorLista } from '@/listas/ui/EditorLista';
import { EditorMeta } from '@/metas/ui/EditorMeta';
import { EditorDisco } from '@/musica/ui/EditorDisco';
import { EditorPlaylist } from '@/musica/ui/EditorPlaylist';
import { usePiso } from '@/piso/consultas';
import { buscarEn, type Hallazgo } from '../dominio';

export function Buscador() {
  const { piso } = usePiso();
  const { abrir, cerrar } = useDialogos();
  const navegar = useNavigate();
  const [frase, setFrase] = useState('');
  const hallazgos = buscarEn(piso, frase);

  function ir({ tipo, id, dia }: Hallazgo) {
    switch (tipo) {
      case 'item':
        return abrir(<EditorEntrada id={id} />);
      case 'nota':
        return abrir(<EditorNota id={id} />);
      case 'gasto':
        return abrir(<EditorMovimiento id={id} />);
      case 'libro':
        return abrir(<EditorLibro id={id} />);
      case 'meta':
        return abrir(<EditorMeta id={id} />);
      case 'disco':
        return abrir(<EditorDisco id={id} />);
      case 'plist':
        return abrir(<EditorPlaylist id={id} />);
      case 'chk':
        return abrir(<EditorLista id={id} />);
      case 'dia':
        cerrar();
        return void navegar({ to: '/diario', search: { dia } });
      case 'esc':
        cerrar();
        return void navegar({ to: '/musica' });
    }
  }
  return (
    <Dialogo titulo="Buscar">
      <Campo
        etiqueta="En tareas, notas, diario, gastos y libros"
        autoComplete="off"
        autoFocus
        valor={frase}
        onCambiar={setFrase}
      />
      <div>
        {hallazgos.map((h) => (
          <div key={`${h.tipo}${h.id}`} className="it">
            <button type="button" className="t" onClick={() => ir(h)}>
              {h.texto}
              <br />
              <span className="sm mut">
                {h.que}
                {h.dia && `, ${formatoDia(h.dia, { day: 'numeric', month: 'short' })}`}
              </span>
            </button>
          </div>
        ))}
        {!hallazgos.length && frase.trim().length > 1 && <Vacio>Nada con esas palabras.</Vacio>}
      </div>
    </Dialogo>
  );
}
