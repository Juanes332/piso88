import { plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Vacio } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useCambiar, usePiso } from '@/piso/consultas';
import { estadoDe } from '../reglas';
import { lomoDe } from './colores';
import { EditorLibro } from './EditorLibro';
import { Portada } from './Portada';

const entre = (min: number, n: number, max: number) => Math.min(max, Math.max(min, n));

export function Estanteria() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const terminados = piso.libro
    .filter((l) => estadoDe(l) === 'fin')
    .sort((a, b) => a.end.localeCompare(b.end));
  return (
    <section className="card stackg">
      <h2>Tu estantería: {plural(terminados.length, 'libro', 'libros')}</h2>
      <div id="shelf">
        {terminados.map((l, i) => (
          <button
            key={l.id}
            type="button"
            title={l.t}
            // El lomo crece con el título y engorda con las páginas.
            style={{
              background: lomoDe(l.c),
              height: entre(140, l.t.length * 9 + 34, 196),
              width: entre(44, l.p / 7, 66),
              animationDelay: `${i * 70}ms`,
            }}
            onClick={() => abrir(<EditorLibro id={l.id} />)}
          >
            {l.t}
          </button>
        ))}
        {!terminados.length && (
          <p className="mut" style={{ alignSelf: 'center' }}>
            Tu primer libro terminado caerá aquí.
          </p>
        )}
      </div>
    </section>
  );
}

export function QuieroLeer() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const { abrir } = useDialogos();
  const libros = piso.libro.filter((l) => ['quiero', 'pausa'].includes(estadoDe(l)));
  return (
    <section className="card stackg">
      <h2>Quiero leer</h2>
      {libros.length ? (
        <div className="ws">
          {libros.map((l) => (
            <div key={l.id}>
              <Portada libro={l} onAbrir={() => abrir(<EditorLibro id={l.id} />)} />
              <button
                type="button"
                className="b2"
                onClick={() => {
                  rafaga('page');
                  cambiar({ [l.id]: { st: 'leyendo', u: Date.now() } }, 'Libro abierto');
                }}
              >
                {estadoDe(l) === 'pausa' ? 'Retomar' : 'Empezar'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <Vacio>Los próximos en tu lista.</Vacio>
      )}
    </section>
  );
}
