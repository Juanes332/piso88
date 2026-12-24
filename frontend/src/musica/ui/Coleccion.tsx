import { getRouteApi } from '@tanstack/react-router';
import type { Entrada } from '@/agenda/dominio';
import { EditorEntrada } from '@/agenda/ui/EditorEntrada';
import { type Dia, diasEntre, formatoDia, hoy } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Chips, Vacio } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { portada } from '@/pixel/dibujos.js';
import { type Disco, estadosDisco, type Playlist } from '../dominio';
import { type FiltroDisco, filtrosDisco } from '../partes';
import { EditorDisco } from './EditorDisco';
import { EditorPlaylist } from './EditorPlaylist';
import { Enlace, Estrellas, Seccion } from './piezas';

const ruta = getRouteApi('/_piso/musica');

function TarjetaDisco({ disco }: { disco: Disco }) {
  const { abrir } = useDialogos();
  return (
    <div>
      <button type="button" onClick={() => abrir(<EditorDisco id={disco.id} />)}>
        <Arte className="cv" de={portada(disco.t + disco.a)} />
        <b>{disco.t}</b>
        <span className="sm mut">{[disco.a, disco.g].filter(Boolean).join(' · ')}</span>
        {disco.r ? <Estrellas nota={disco.r} /> : <span className="sm">{estadosDisco[disco.st]}</span>}
      </button>
      <Enlace a={disco.l} />
    </div>
  );
}
function Discoteca() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const { estado } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const discos = piso.disco.filter((x) => !estado || filtrosDisco[x.st] === estado).sort((a, b) => b.r - a.r);
  return (
    <Seccion
      titulo="Tu discoteca"
      accion={
        <button type="button" className="b" onClick={() => abrir(<EditorDisco />)}>
          Añadir música
        </button>
      }
    >
      <Chips<FiltroDisco | ''>
        etiqueta="Filtrar"
        valor={estado ?? ''}
        opciones={[['', 'Todo'], ...filtrosDisco.map((f, i) => [f, estadosDisco[i]] as const)]}
        onElegir={(f) =>
          void navegar({ search: (s) => ({ ...s, estado: f || undefined }), resetScroll: false })
        }
      />
      <div className="al">
        {discos.map((d) => (
          <TarjetaDisco key={d.id} disco={d} />
        ))}
        {!discos.length && <Vacio>Guarda aquí lo que quieres escuchar y puntúa lo que ya escuchaste.</Vacio>}
      </div>
    </Seccion>
  );
}

const A_LA_VISTA = 4;
function TarjetaPlaylist({ playlist }: { playlist: Playlist }) {
  const { abrir } = useDialogos();
  const canciones = playlist.so.split('\n').filter((s) => s.trim());
  return (
    <div className="hb mu-lista">
      <button
        type="button"
        className="mu-playlist"
        onClick={() => abrir(<EditorPlaylist id={playlist.id} />)}
      >
        <span className="sm mut">{playlist.mo}</span>
        <h3>{playlist.t}</h3>
        <span className="sm mu-canciones">
          {canciones.slice(0, A_LA_VISTA).join('\n')}
          {canciones.length > A_LA_VISTA && `\ny ${canciones.length - A_LA_VISTA} más`}
        </span>
      </button>
      <Enlace a={playlist.l} />
    </div>
  );
}
function Playlists() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  return (
    <Seccion
      titulo="Playlists por momento"
      accion={
        <button type="button" className="b2" onClick={() => abrir(<EditorPlaylist />)}>
          Nueva playlist
        </button>
      }
    >
      <div className="hg mu-playlists">
        {piso.plist.map((p) => (
          <TarjetaPlaylist key={p.id} playlist={p} />
        ))}
        {!piso.plist.length && <Vacio>Una para enfocarte, otra para moverte, otra para dormir.</Vacio>}
      </div>
    </Seccion>
  );
}

function cuantoFalta(dia: Dia) {
  const n = diasEntre(hoy(), dia);
  if (n > 1) return `Faltan ${n} días`;
  return n === 1 ? 'Mañana' : n === 0 ? 'Hoy' : 'Visto';
}
function FilaConcierto({ concierto: c }: { concierto: Entrada }) {
  const { abrir } = useDialogos();
  const dia = formatoDia(c.d, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <div className="it">
      <button type="button" className="t" onClick={() => abrir(<EditorEntrada id={c.id} />)}>
        <b>{c.t}</b>
        <br />
        <span className="sm mut">{[dia, c.h, c.nt].filter(Boolean).join(', ')}</span>
      </button>
      <b>{cuantoFalta(c.d)}</b>
    </div>
  );
}
const concierto = {
  t: 'Concierto: ',
  type: 'evento',
  mu: true,
  mio: true,
  min: 180,
  h: '20:00',
} as const satisfies Partial<Entrada>;
function Conciertos() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const conciertos = piso.item.filter((e) => e.mu && e.d).sort((a, b) => a.d.localeCompare(b.d));
  return (
    <Seccion
      titulo="Conciertos"
      accion={
        <button type="button" className="b2" onClick={() => abrir(<EditorEntrada inicial={concierto} />)}>
          Añadir concierto
        </button>
      }
    >
      <div>
        {conciertos.map((c) => (
          <FilaConcierto key={c.id} concierto={c} />
        ))}
        {!conciertos.length && <Vacio>El próximo también saldrá en tu semana.</Vacio>}
      </div>
    </Seccion>
  );
}

export const Coleccion = () => (
  <>
    <Discoteca />
    <Playlists />
    <Conciertos />
  </>
);
