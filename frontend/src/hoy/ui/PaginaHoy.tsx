import { useState } from 'react';
import { type Entrada, entradasDe, esTarea, hechaEn, porHora } from '@/agenda/dominio';
import { EditorEntrada } from '@/agenda/ui/EditorEntrada';
import { useMarcarEntrada } from '@/agenda/ui/useMarcarEntrada';
import { entender } from '@/captura/dominio';
import { describir, useCapturar } from '@/captura/ui/useCapturar';
import { decimal, hoy, plural } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Vacio } from '@/compartido/ui/piezas';
import { Animo } from '@/diario/ui/Animo';
import { useAnotarDia } from '@/diario/ui/useAnotarDia';
import type { Habito } from '@/habitos/dominio';
import { avanceDe, racha, resumenDelDia, siguienteAvance } from '@/habitos/reglas';
import { EditorHabito } from '@/habitos/ui/EditorHabito';
import { useMarcarHabito } from '@/habitos/ui/useMarcarHabito';
import { Arte } from '@/pixel/Arte';
import { bot, camaDurmiendo } from '@/pixel/dibujos.js';
import { Escena } from '@/pixel/Escena';
import { servirAgua } from '@/pixel/escenas.js';
import { usePiso } from '@/piso/consultas';
import { Mision } from '@/sistema/ui/Mision';
import { Apartamento } from './Apartamento';
import { Portal } from './Portal';
import { Respirar } from './Respirar';
import './estilos.css';

export function PaginaHoy() {
  return (
    <>
      <Apartamento />
      <div className="page stackg">
        <CapturaRapida />
        <Mision />
        <Portal />
        <div id="hoy2">
          <div className="stackg">
            <Habitos />
            <Agenda />
          </div>
          <div className="stackg">
            <Agua />
            <section className="card stackg">
              <h2>¿Cómo va el día?</h2>
              <Animo dia={hoy()} />
            </section>
            <Sueño />
            <Calma />
          </div>
        </div>
      </div>
    </>
  );
}

function CapturaRapida() {
  const { piso } = usePiso();
  const capturar = useCapturar();
  const [frase, setFrase] = useState('');
  const c = entender(frase);
  return (
    <form
      className="card stackg captura"
      onSubmit={(e) => {
        e.preventDefault();
        if (capturar(frase)) setFrase('');
      }}
    >
      <label htmlFor="cap">
        <h2>Sácalo de la cabeza</h2>
      </label>
      <div className="row">
        <input
          id="cap"
          className="g"
          autoComplete="off"
          maxLength={300}
          placeholder="Dentista el martes a las 3"
          value={frase}
          onChange={(e) => setFrase(e.target.value)}
        />
        <button className="b">Guardar</button>
      </div>
      <div className="row wrap sm" aria-live="polite">
        {c
          ? describir(c, piso)
          : 'Prueba «gasté 20 mil en almuerzo», «leí 12 páginas», «escuché Azotea de Clara Voltio» o «nota: idea».'}
      </div>
    </form>
  );
}

function Habitos() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const { tocan } = resumenDelDia(piso, hoy());
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Hábitos</h2>
        <button type="button" className="b2" onClick={() => abrir(<EditorHabito />)}>
          Añadir hábito
        </button>
      </div>
      <div className="hg">
        {tocan.map((h) => (
          <TarjetaHabito key={h.id} habito={h} />
        ))}
      </div>
      {!tocan.length && <Vacio>Hoy no toca ninguno. Añade un hábito y su bot llegará al apartamento.</Vacio>}
    </section>
  );
}
function TarjetaHabito({ habito: h }: { habito: Habito }) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const marcar = useMarcarHabito();
  const v = avanceDe(piso, h, hoy());
  const seguidos = racha(piso, h);
  return (
    <div className="hb" style={{ '--f': Math.min(100, (v / h.g) * 100) }}>
      <button
        type="button"
        className="go"
        aria-pressed={v >= h.g}
        onClick={() => marcar(h, hoy(), siguienteAvance(piso, h, hoy()))}
      >
        <Arte de={bot(h.c, { dormido: v < h.g })} />
        <h3>{h.n}</h3>
        <span className="n">{h.g > 1 ? `${v} de ${h.g} ${h.u}` : v ? 'Hecho' : 'Pendiente'}</span>
        <br />
        <span className="sm mut">
          {seguidos ? plural(seguidos, 'día seguido', 'días seguidos') : 'Empieza hoy'}
        </span>
      </button>
      <button
        type="button"
        className="ed"
        aria-label={`Editar ${h.n}`}
        onClick={() => abrir(<EditorHabito id={h.id} />)}
      >
        ⋯
      </button>
    </div>
  );
}

function Agenda() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const atrasadas = piso.item.filter((i) => esTarea(i) && !i.ok && i.d && i.d < hoy());
  const entradas = [...entradasDe(piso.item, hoy()), ...atrasadas].sort(porHora);
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Tu día</h2>
        <button type="button" className="b2" onClick={() => abrir(<EditorEntrada inicial={{ d: hoy() }} />)}>
          Añadir
        </button>
      </div>
      <div>
        {entradas.map((e) => (
          <Fila key={e.id} entrada={e} />
        ))}
        {!entradas.length && <Vacio>Nada anotado para hoy. El día es tuyo.</Vacio>}
      </div>
    </section>
  );
}
function Fila({ entrada: e }: { entrada: Entrada }) {
  const { abrir } = useDialogos();
  const marcar = useMarcarEntrada();
  const hecha = hechaEn(e, hoy());
  return (
    <div className={`it p${e.pr}`}>
      <button
        type="button"
        className="ck"
        aria-pressed={hecha}
        aria-label={`Marcar ${e.t}`}
        onClick={() => marcar(e, hoy())}
      />
      <button
        type="button"
        className={hecha ? 't done' : 't'}
        onClick={() => abrir(<EditorEntrada id={e.id} />)}
      >
        {e.t}
        {esTarea(e) && e.d < hoy() && (
          <span className="sm mut">
            {' '}
            del {Number(e.d.slice(8))}/{Number(e.d.slice(5, 7))}
          </span>
        )}
      </button>
      <time>{e.h}</time>
    </div>
  );
}

function Agua() {
  const { water } = usePiso().piso.jornada(hoy());
  const anotar = useAnotarDia();
  return (
    <section className="card">
      <div className="row agua">
        <div id="glb">
          <Escena id="glass" tipo="glass" mundo={{ vasos: water }} />
        </div>
        <div className="g stackg">
          <h2>Agua</h2>
          <p className="sm mut">
            {water >= 8
              ? 'Tanque lleno. Bien ahí.'
              : water
                ? `Faltan ${8 - water}`
                : 'El dispensador está listo'}
          </p>
          <p>
            <b className="num">{water}</b> <span className="mut">de 8 vasos</span>
          </p>
          <div className="row">
            <button
              type="button"
              className="b g"
              disabled={water >= 40}
              onClick={() => {
                servirAgua();
                anotar(hoy(), { water: water + 1 });
              }}
            >
              Un vaso
            </button>
            <button
              type="button"
              className="b2"
              aria-label="Quitar un vaso"
              disabled={!water}
              onClick={() => anotar(hoy(), { water: water - 1 })}
            >
              −
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Sueño() {
  const { sleep } = usePiso().piso.jornada(hoy());
  const anotar = useAnotarDia();
  return (
    <section className="card stackg">
      <div className="row sp">
        <Arte id="bed" de={camaDurmiendo()} />
        <div className="g">
          <h2>Sueño</h2>
          <p className="mut">{sleep ? `${decimal(sleep)} horas anoche` : '¿Cuánto dormiste?'}</p>
        </div>
        <div className="row">
          <button
            type="button"
            className="b2"
            aria-label="Media hora menos"
            onClick={() => anotar(hoy(), { sleep: Math.max(0, (sleep || 8) - 0.5) })}
          >
            −
          </button>
          <button
            type="button"
            className="b2"
            aria-label="Media hora más"
            onClick={() => anotar(hoy(), { sleep: Math.min(16, (sleep || 7) + 0.5) })}
          >
            +
          </button>
        </div>
      </div>
    </section>
  );
}

function Calma() {
  const { abrir } = useDialogos();
  return (
    <section className="card hondo row calma">
      <Arte className="ar" de={bot('medusa')} />
      <div className="g stackg">
        <h2>Un minuto de calma</h2>
        <p>Respira al ritmo del farol.</p>
        <button type="button" className="b" onClick={() => abrir(<Respirar />)}>
          Respirar
        </button>
      </div>
    </section>
  );
}
