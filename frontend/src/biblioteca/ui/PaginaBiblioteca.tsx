import { useEffect, useRef, useState } from 'react';
import type { Dia } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { SieteDias, totalSieteDias, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { EditorLibro } from './EditorLibro';
import './estilos.css';
import { Estanteria, QuieroLeer } from './Estantes';
import { LeyendoAhora } from './LeyendoAhora';
import { MetaAnual } from './MetaAnual';

function PaginasDeLaSemana() {
  const { piso } = usePiso();
  const paginas = (d: Dia) => piso.jornada(d).pg;
  return (
    <section className="card stackg">
      <h2>{totalSieteDias(paginas)} páginas en siete días</h2>
      <SieteDias valor={paginas} color="#b7a6f5" />
    </section>
  );
}

function FraseGuardada() {
  const { piso } = usePiso();
  const [turno, setTurno] = useState(0);
  const frases = piso.libro.flatMap((l) =>
    l.ci
      .split('\n')
      .filter((s) => s.trim())
      .map((texto) => ({ texto, de: l.t })),
  );
  const frase = frases[turno % frases.length];
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Una frase guardada</h2>
        <button type="button" className="b2" onClick={() => setTurno(turno + 1)}>
          Otra
        </button>
      </div>
      {frase ? (
        <div className="qt">
          «{frase.texto}»
          <br />
          <span className="sm mut">{frase.de}</span>
        </div>
      ) : (
        <Vacio>Guarda tus frases favoritas al editar un libro y aparecerán aquí.</Vacio>
      )}
    </section>
  );
}

/** Verdadero durante un momento después de cada avance. */
function useHojear() {
  const [hojeando, setHojeando] = useState(false);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const hojear = () => {
    clearTimeout(reloj.current);
    setHojeando(true);
    reloj.current = setTimeout(() => setHojeando(false), 1400);
  };
  return { hojeando, hojear };
}

export function PaginaBiblioteca() {
  const { abrir } = useDialogos();
  const { hojeando, hojear } = useHojear();
  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <h1>Biblioteca</h1>
        <button type="button" className="b" onClick={() => abrir(<EditorLibro />)}>
          Añadir libro
        </button>
      </div>
      <MetaAnual hojeando={hojeando} />
      <h2>Leyendo ahora</h2>
      <LeyendoAhora onAvanzar={hojear} />
      <div className="two">
        <PaginasDeLaSemana />
        <FraseGuardada />
      </div>
      <Estanteria />
      <QuieroLeer />
    </div>
  );
}
