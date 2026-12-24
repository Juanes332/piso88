import { useForm } from '@tanstack/react-form';
import { type Dia, formatoDia } from '@/compartido/fechas';
import { Barra, Caras, SieteDias, totalSieteDias, Vacio } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { animos } from '@/diario/dominio';
import { useCambiar, usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { cara, disco } from '@/pixel/dibujos.js';
import { artistasFavoritos, escuchasDe, nombreDelDia, registroPorDia } from '../calculos';
import type { Escucha } from '../dominio';
import { escuchar } from '../reglas';
import { ALGO_ESCRITO } from './campos';

function QueEscuchas() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const form = useForm({
    defaultValues: { titulo: '', artista: '', animo: 3 },
    onSubmit: ({ value }) => {
      const titulo = value.titulo.trim();
      cambiar(escuchar(piso, titulo, value.artista.trim(), value.animo), `${titulo}, en tu registro`);
      rafaga('note', 22);
      form.setFieldValue('titulo', '');
      form.setFieldValue('artista', '');
    },
  });
  return (
    <section className="card stackg mu-morada">
      <h2>¿Qué estás escuchando?</h2>
      <form
        className="stackg mu-corto"
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
      >
        <div className="row wrap">
          <form.Field name="titulo">
            {(c) => (
              <input
                className="g mu-medio"
                placeholder="Canción o álbum"
                aria-label="Canción o álbum"
                maxLength={100}
                required
                pattern={ALGO_ESCRITO}
                value={c.state.value}
                onChange={(e) => c.handleChange(e.target.value)}
              />
            )}
          </form.Field>
          <form.Field name="artista">
            {(c) => (
              <input
                className="g mu-medio"
                placeholder="Artista"
                aria-label="Artista"
                maxLength={80}
                value={c.state.value}
                onChange={(e) => c.handleChange(e.target.value)}
              />
            )}
          </form.Field>
        </div>
        <p className="mu-fuerte">¿Cómo te hace sentir?</p>
        <div id="emf">
          <form.Field name="animo">
            {(c) => <Caras valor={c.state.value} onElegir={c.handleChange} />}
          </form.Field>
        </div>
        <button className="b">Registrar</button>
      </form>
    </section>
  );
}

function TusArtistas({ escuchas }: { escuchas: readonly Escucha[] }) {
  const favoritos = artistasFavoritos(escuchas);
  const max = favoritos[0]?.[1] ?? 1;
  return (
    <section className="card stackg">
      <h2>Tus artistas</h2>
      {favoritos.map(([artista, veces]) => (
        <div key={artista} className="row">
          <Arte className="mu-artista" de={disco(artista)} />
          <div className="g">
            <div className="row sp">
              <b>{artista}</b>
              <span>{veces}</span>
            </div>
            <Barra de={veces / max} color="#a98cf0" />
          </div>
        </div>
      ))}
      {!favoritos.length && <Vacio>Tus artistas más escuchados saldrán aquí.</Vacio>}
    </section>
  );
}

const diaLargo = (d: Dia) => formatoDia(d, { weekday: 'long', day: 'numeric', month: 'short' });
function TuRegistro({ escuchas }: { escuchas: readonly Escucha[] }) {
  const cambiar = useCambiar();
  const grupos = registroPorDia(escuchas);
  return (
    <section className="card">
      <h2>Tu registro</h2>
      {grupos.map(({ dia, escuchas: suyas }) => (
        <div key={dia}>
          <h3 className="mu-dia">{nombreDelDia(dia, diaLargo)}</h3>
          {suyas.map((e) => (
            <div key={e.id} className="it mu-sin-linea">
              <Arte className="mu-funda" de={disco(e.t)} />
              <div className="g">
                <b>{e.t}</b>
                <br />
                <span className="sm mut">{e.a}</span>
              </div>
              <Arte className="mu-animo" title={animos[e.m]?.nombre} de={cara(e.m)} />
              <button
                type="button"
                className="mu-quitar"
                aria-label={`Quitar ${e.t}`}
                onClick={() => cambiar({ [e.id]: null }, 'Quitada del registro')}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ))}
      {!grupos.length && <Vacio>Registra la primera canción de hoy.</Vacio>}
    </section>
  );
}

export function Registro() {
  const { piso } = usePiso();
  const escuchas = (d: Dia) => escuchasDe(piso.esc, d);
  return (
    <>
      <QueEscuchas />
      <div className="two">
        <section className="card stackg">
          <h2>{totalSieteDias(escuchas)} escuchas en siete días</h2>
          <SieteDias valor={escuchas} color="#ee86b7" />
        </section>
        <TusArtistas escuchas={piso.esc} />
      </div>
      <TuRegistro escuchas={piso.esc} />
    </>
  );
}
