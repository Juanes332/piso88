import { getRouteApi } from '@tanstack/react-router';
import {
  aFecha,
  type Dia,
  diasDelMes,
  formatoDia,
  hoy,
  huecosDelMes,
  mesDe,
  moverMes,
  plural,
} from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Pasos, Vacio } from '@/compartido/ui/piezas';
import { Titulo } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { animos } from '../dominio';
import { Animo } from './Animo';
import { EditorNota } from './EditorNota';
import { useAnotarDia } from './useAnotarDia';
import { useBorrador } from './useBorrador';

const ruta = getRouteApi('/_piso/diario');
const preguntas = [
  '¿Qué te sorprendió?',
  '¿Qué canción sonó en tu cabeza?',
  '¿Con quién quisiste hablar?',
  '¿Qué dejarías para mañana?',
  '¿Qué te dio calma?',
  '¿Qué hiciste solo por gusto?',
  '¿Qué repetirías?',
];

export function PaginaDiario() {
  const { dia: elegido, mes } = ruta.useSearch();
  const dia = elegido && elegido <= hoy() ? elegido : hoy();
  return (
    <div className="page stackg">
      <Titulo objeto="diario">Diario</Titulo>
      <div className="two">
        <Entrada key={dia} dia={dia} />
        <Calendario dia={dia} mes={mes ?? mesDe(dia)} />
      </div>
      <Notas />
    </div>
  );
}

function Entrada({ dia }: { dia: Dia }) {
  const { piso, esEjemplo } = usePiso();
  const anotar = useAnotarDia();
  const jornada = piso.jornada(dia);
  const nota = useBorrador(jornada.note, (note) => anotar(dia, { note }));
  const buenas = useBorrador(jornada.gr, (gr) => anotar(dia, { gr }));
  const estado =
    nota.pendiente || buenas.pendiente ? '…' : jornada.note ? (esEjemplo ? 'Ejemplo' : 'Guardado') : '';
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>{dia === hoy() ? 'Hoy' : formatoDia(dia, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        <span className="sm mut" role="status">
          {estado}
        </span>
      </div>
      <Animo dia={dia} />
      <textarea
        id="jt"
        aria-label="Entrada del diario"
        placeholder="Una línea basta."
        maxLength={20_000}
        value={nota.texto}
        onChange={(e) => nota.escribir(e.target.value)}
        onBlur={nota.soltar}
      />
      <p className="mut">{preguntas[aFecha(dia).getDate() % 7]}</p>
      <label>
        <b>Tres cosas buenas</b>
        <textarea
          rows={3}
          maxLength={5000}
          value={buenas.texto}
          onChange={(e) => buenas.escribir(e.target.value)}
          onBlur={buenas.soltar}
        />
      </label>
    </section>
  );
}

function Calendario({ dia, mes }: { dia: Dia; mes: string }) {
  const { piso } = usePiso();
  const navegar = ruta.useNavigate();
  const dias = diasDelMes(mes).map((d) => piso.jornada(d));
  const conAnimo = dias.flatMap((j) => (j.mood === undefined ? [] : [j.mood]));
  const medio = animos[Math.round(conAnimo.reduce((a, b) => a + b, 0) / conAnimo.length)];
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>{formatoDia(`${mes}-01`, { month: 'long', year: 'numeric' })}</h2>
        <Pasos
          de="Mes"
          onMover={(n) =>
            void navegar({ search: (s) => ({ ...s, mes: moverMes(mes, n) }), resetScroll: false })
          }
        />
      </div>
      <div id="cal">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => (
          <b key={x} className="sm centro">
            {x}
          </b>
        ))}
        {Array.from({ length: huecosDelMes(mes) }, (_, i) => (
          <i key={i} />
        ))}
        {dias.map((j) => {
          const animo = j.mood === undefined ? undefined : animos[j.mood];
          const n = Number(j.d.slice(8));
          return (
            <button
              key={j.d}
              type="button"
              className={j.d === dia ? 's' : undefined}
              disabled={j.d > hoy()}
              aria-label={animo ? `${n}, ${animo.nombre}` : String(n)}
              aria-current={j.d === dia ? 'date' : undefined}
              style={j.d > hoy() ? { opacity: 0.4 } : animo && { background: animo.color, color: '#14132b' }}
              onClick={() => void navegar({ search: { dia: j.d, mes }, resetScroll: false })}
            >
              {n}
              {j.note && '·'}
            </button>
          );
        })}
      </div>
      <p className="mut">
        {medio
          ? `${plural(conAnimo.length, 'día registrado', 'días registrados')}. Ánimo medio: ${medio.nombre.toLowerCase()}. El punto marca los días con texto.`
          : 'Elige una cara y el día toma su color.'}
      </p>
    </section>
  );
}

function Notas() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  return (
    <section className="card stackg">
      <div className="row sp">
        <h2>Notas sueltas</h2>
        <button type="button" className="b2" onClick={() => abrir(<EditorNota />)}>
          Nueva nota
        </button>
      </div>
      <div className="hg notas">
        {piso.nota.map((n) => (
          <button key={n.id} type="button" className="hb" onClick={() => abrir(<EditorNota id={n.id} />)}>
            {n.t}
          </button>
        ))}
      </div>
      {!piso.nota.length && <Vacio>Escribe «nota: …» en Hoy y aparecerá aquí.</Vacio>}
    </section>
  );
}
