import { useDialogos } from '@/compartido/ui/Dialogo';
import { Barra } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import type { Libro } from '../dominio';
import { leyendoAhora } from '../reglas';
import { lomoDe } from './colores';
import { EditorLibro } from './EditorLibro';
import { EditorPagina } from './EditorPagina';
import { Portada } from './Portada';
import { useLeer } from './useLeer';

function Abierto({ libro, onAvanzar }: { libro: Libro; onAvanzar: () => void }) {
  const leer = useLeer();
  const { abrir } = useDialogos();
  const sumar = (n: number) => {
    leer(libro, n);
    onAvanzar();
  };
  return (
    <article className="rd">
      <Portada libro={libro} onAbrir={() => abrir(<EditorLibro id={libro.id} />)} />
      <div className="stackg">
        <h3>{libro.t}</h3>
        <p className="num">
          {libro.r} <span className="mut">de {libro.p}</span>
        </p>
        <Barra de={libro.r / libro.p} color={lomoDe(libro.c)} />
        <div className="row wrap">
          <button type="button" className="b" onClick={() => sumar(10)}>
            +10
          </button>
          <button type="button" className="b2" onClick={() => sumar(1)}>
            +1
          </button>
          <button
            type="button"
            className="b2"
            onClick={() => abrir(<EditorPagina id={libro.id} onAvanzar={onAvanzar} />)}
          >
            Voy en…
          </button>
        </div>
      </div>
    </article>
  );
}

export function LeyendoAhora({ onAvanzar }: { onAvanzar: () => void }) {
  const { piso } = usePiso();
  const libros = leyendoAhora(piso);
  return (
    <div className="two">
      {libros.length ? (
        libros.map((l) => <Abierto key={l.id} libro={l} onAvanzar={onAvanzar} />)
      ) : (
        <p className="card mut">Ningún libro abierto. Empieza uno de «Quiero leer» o añade otro.</p>
      )}
    </div>
  );
}
