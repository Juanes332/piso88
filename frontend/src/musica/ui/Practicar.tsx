import type { CSSProperties } from 'react';
import { decimal, type Dia, formatoDia } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { SieteDias, totalSieteDias, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { pieza } from '@/pixel/dibujos.js';
import { minutosDe, minutosPorInstrumento } from '../calculos';
import type { Practica } from '../dominio';
import { alternarMetronomo, compases, ponerCompas, ponerPulsos, useMetronomo } from '../metronomo';
import { empezarPractica, terminarPractica, useInicioDePractica } from '../practica';
import { minutero, useInstante } from '../tiempo';
import { EditorPractica } from './EditorPractica';

const METRONOMO = `<svg viewBox="0 0 130 140" aria-hidden="true"><g>${pieza('metro')}</g><g id="pen">${pieza('pend')}</g><g>${pieza('base')}</g></svg>`;
/** `--bt` es lo que dura cada ida del péndulo. */
const alCompas = (v: CSSProperties & { '--bt': string }): CSSProperties => v;

function Metronomo() {
  const { activo, pulsos, compas } = useMetronomo();
  return (
    <section className="card stackg mu-morada">
      <h2>Metrónomo</h2>
      <div id="met" className={activo ? 'tic' : undefined} style={alCompas({ '--bt': `${60 / pulsos}s` })}>
        <Arte de={METRONOMO} />
        <div className="stackg mu-corto">
          <p className="num mu-pulsos">
            {pulsos} <small>bpm</small>
          </p>
          <input
            type="range"
            min={40}
            max={220}
            value={pulsos}
            aria-label="Pulsos por minuto"
            onChange={(e) => ponerPulsos(Number(e.target.value))}
          />
          <div className="row wrap">
            <button type="button" className="b" onClick={alternarMetronomo}>
              {activo ? 'Parar' : 'Iniciar'}
            </button>
            <label className="row sm mu-compas">
              Compás
              <select
                value={compas}
                onChange={(e) => {
                  const c = compases.find((x) => x === e.target.value);
                  if (c) ponerCompas(c);
                }}
              >
                {compases.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}

function Sesion() {
  const { abrir } = useDialogos();
  const inicio = useInicioDePractica();
  const ahora = useInstante(inicio > 0);
  return (
    <section className="card row wrap mu-onda">
      <div className="g mu-sesion">
        <h2>Sesión de práctica</h2>
        <p className="num mu-cronometro" role="timer">
          {minutero(inicio ? Math.max(0, ahora - inicio) / 1000 : 0)}
        </p>
      </div>
      <button
        type="button"
        className="b"
        onClick={() => {
          if (inicio) abrir(<EditorPractica inicial={{ min: terminarPractica() }} />);
          else empezarPractica();
        }}
      >
        {inicio ? 'Terminar y anotar' : 'Empezar a practicar'}
      </button>
    </section>
  );
}

function FilaPractica({ practica: p }: { practica: Practica }) {
  const { abrir } = useDialogos();
  return (
    <div className="it">
      <button type="button" className="t" onClick={() => abrir(<EditorPractica id={p.id} />)}>
        {[p.ins, p.nt].filter(Boolean).join(', ')}
        <br />
        <span className="sm mut">
          {formatoDia(p.d, { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      </button>
      <b>{p.min} min</b>
    </div>
  );
}

export function Practicar() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const minutos = (d: Dia) => minutosDe(piso.prac, d);
  const recientes = piso.prac.toSorted((a, b) => b.d.localeCompare(a.d));
  const totales = minutosPorInstrumento(recientes)
    .map(([ins, min]) => `${ins}: ${decimal(min / 60)} h en total`)
    .join('. ');
  return (
    <>
      <div className="two">
        <section className="card stackg">
          <div className="row sp">
            <h2>{totalSieteDias(minutos)} min en siete días</h2>
            <button type="button" className="b2" onClick={() => abrir(<EditorPractica />)}>
              Anotar
            </button>
          </div>
          <SieteDias valor={minutos} color="#ee86b7" />
          <p className="mut">{totales || 'Anota tu primera sesión.'}</p>
        </section>
        <Metronomo />
      </div>
      <Sesion />
      <section className="card stackg">
        <h2>Últimas sesiones</h2>
        <div>
          {recientes.slice(0, 20).map((p) => (
            <FilaPractica key={p.id} practica={p} />
          ))}
          {!recientes.length && <Vacio>Tus sesiones aparecerán aquí.</Vacio>}
        </div>
      </section>
    </>
  );
}
