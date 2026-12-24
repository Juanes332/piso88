import { formatoDia, hoy } from '@/compartido/fechas';
import { Campo } from '@/compartido/ui/campos';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Chips, Dibujo, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { disco, pieza, vinilo } from '@/pixel/dibujos.js';
import { ponerAmbiente, silenciarAmbientes, useAmbiente } from '../ambiente';
import {
  ambientes,
  estaciones,
  type IdAmbiente,
  type IdEstacion,
  idsAmbiente,
  idsEstacion,
} from '../catalogo';
import type { Pista } from '../puertos';
import {
  alternar,
  alternarAzar,
  elegir,
  irASegundo,
  ponerVolumen,
  quitarPista,
  rotulo,
  saltar,
  subirPistas,
  useAvancePista,
  useReproduccion,
} from '../reproductor';
import { minutero } from '../tiempo';
import { EditorCancionDelDia } from './EditorCancionDelDia';
import { BotonSonar, Ecualizador, Seccion } from './piezas';

const BRAZO = `<svg id="arm" viewBox="0 0 100 210" aria-hidden="true">${pieza('brazo')}</svg>`;

function Avance() {
  const { va, dura } = useAvancePista();
  return (
    <div>
      <input
        type="range"
        min={0}
        max={dura || 1}
        step="any"
        value={va}
        aria-label="Avance de la pista"
        aria-valuetext={minutero(va)}
        onChange={(e) => irASegundo(Number(e.target.value))}
      />
      <div className="row sp sm">
        <span>{minutero(va)}</span>
        <span>{minutero(dura)}</span>
      </div>
    </div>
  );
}

function Tocadiscos() {
  const r = useReproduccion();
  const { nombre, detalle } = rotulo(r);
  return (
    <section id="deck" className={r.suena ? 'on' : undefined}>
      <div id="tt">
        <Arte id="vin" de={vinilo(nombre)} />
        <Arte de={BRAZO} />
      </div>
      <div className="stackg">
        <div className="row sp">
          <div className="g">
            <p className="mu-detalle">{detalle}</p>
            <h2 className="mu-titulo">{nombre}</h2>
          </div>
          <Ecualizador />
        </div>
        {r.fuente.de === 'pista' && <Avance />}
        <div className="row wrap">
          <button type="button" className="pb" aria-label="Anterior" onClick={() => saltar(-1)}>
            <Dibujo de="ant" />
          </button>
          <BotonSonar grande />
          <button type="button" className="pb" aria-label="Siguiente" onClick={() => saltar(1)}>
            <Dibujo de="sig" />
          </button>
          <button
            type="button"
            className="pb"
            aria-label="Aleatorio"
            aria-pressed={r.azar}
            onClick={alternarAzar}
          >
            <Dibujo de="azar" />
          </button>
          <label className="g mu-volumen">
            Volumen
            <input
              type="range"
              min={0}
              max={100}
              value={r.volumen}
              onChange={(e) => ponerVolumen(Number(e.target.value))}
            />
          </label>
        </div>
        <div>
          <p className="sm mu-rotulo">Estaciones que se componen solas</p>
          <Chips<IdEstacion | ''>
            etiqueta="Estaciones"
            valor={r.fuente.de === 'estacion' ? r.fuente.id : ''}
            opciones={idsEstacion.map((id) => [id, estaciones[id].nombre] as const)}
            onElegir={(id) => id && elegir({ de: 'estacion', id })}
          />
        </div>
      </div>
    </section>
  );
}

function Ambiente({ id }: { id: IdAmbiente }) {
  const volumen = useAmbiente(id);
  return (
    <Campo
      etiqueta={ambientes[id]}
      type="range"
      min={0}
      max={100}
      valor={String(volumen)}
      onCambiar={(v) => ponerAmbiente(id, Number(v))}
    />
  );
}

function FilaPista({ pista }: { pista: Pista }) {
  const { fuente, suena } = useReproduccion();
  const puesta = fuente.id === pista.id;
  return (
    <div className="it">
      <button
        type="button"
        className="t"
        onClick={() => (puesta ? alternar() : elegir({ de: 'pista', id: pista.id }))}
      >
        {puesta ? (
          <>
            <b>{pista.nombre}</b>
            <br />
            <span className="sm mut">{suena ? 'Sonando' : 'En pausa'}</span>
          </>
        ) : (
          pista.nombre
        )}
      </button>
      <button
        type="button"
        className="b2"
        aria-label={`Quitar ${pista.nombre}`}
        onClick={() => quitarPista(pista.id)}
      >
        Quitar
      </button>
    </div>
  );
}

function TusCanciones() {
  const { pistas } = useReproduccion();
  return (
    <Seccion
      titulo="Tus canciones"
      accion={
        <label className="b mu-subir">
          Subir audio
          <input
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
            multiple
            onChange={(e) => {
              const archivos = [...(e.target.files ?? [])];
              // Vaciarlo permite volver a elegir el mismo archivo.
              e.target.value = '';
              if (archivos.length) void subirPistas(archivos);
            }}
          />
        </label>
      }
    >
      <div>
        {pistas.map((p) => (
          <FilaPista key={p.id} pista={p} />
        ))}
        {!pistas.length && (
          <Vacio>
            Sube tus archivos de audio y suenan mientras planeas. Se quedan solo en este dispositivo.
          </Vacio>
        )}
      </div>
    </Seccion>
  );
}

function CancionDeCadaDia() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const hoyEs = hoy();
  const canciones = piso.dia
    .flatMap(({ d, so }) => (so?.t ? [{ d, t: so.t }] : []))
    .sort((a, b) => b.d.localeCompare(a.d))
    .slice(0, 30);
  return (
    <Seccion
      titulo="La canción de cada día"
      accion={
        <button type="button" className="b2" onClick={() => abrir(<EditorCancionDelDia dia={hoyEs} />)}>
          {canciones[0]?.d === hoyEs ? 'Cambiar la de hoy' : 'Elegir la de hoy'}
        </button>
      }
    >
      <div id="so14">
        {canciones.map(({ d, t }) => (
          <button key={d} type="button" onClick={() => abrir(<EditorCancionDelDia dia={d} />)}>
            <Arte de={disco(t)} />
            <b>{t}</b>
            <span className="mut">
              {d === hoyEs ? 'Hoy' : formatoDia(d, { day: 'numeric', month: 'short' })}
            </span>
          </button>
        ))}
        {!canciones.length && (
          <Vacio>Una canción por día. En unos meses será la banda sonora de tu año.</Vacio>
        )}
      </div>
    </Seccion>
  );
}

export const Sonando = () => (
  <>
    <Tocadiscos />
    <Seccion
      titulo="Mezcla de ambiente"
      accion={
        <button type="button" className="b2" onClick={silenciarAmbientes}>
          Silenciar
        </button>
      }
    >
      <div className="mix">
        {idsAmbiente.map((id) => (
          <Ambiente key={id} id={id} />
        ))}
      </div>
    </Seccion>
    <TusCanciones />
    <CancionDeCadaDia />
  </>
);
