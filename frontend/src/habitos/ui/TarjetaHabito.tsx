import { type Dia, diaSemana, formatoDia } from '@/compartido/fechas';
import { Barra } from '@/compartido/ui/piezas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { usePiso } from '@/piso/consultas';
import { type Habito, tocaEl, versionDe, versiones } from '../dominio';
import { avanceDe, racha, totalCumplido } from '../reglas';
import { DetalleHabito } from './DetalleHabito';
import { inicialDia } from './dias';
import { EditorHabito } from './EditorHabito';
import { conColor, Mascota, variables } from './Mascota';
import { useMarcarHabito } from './useMarcarHabito';

export function TarjetaHabito({ habito: h, dias, hoy }: { habito: Habito; dias: readonly Dia[]; hoy: Dia }) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const total = totalCumplido(piso, h);
  const seguidos = racha(piso, h);
  return (
    <article className="hc" style={conColor(h)}>
      <div className="row">
        <div className="pet">
          <Mascota habito={h} />
        </div>
        <button type="button" className="g abrir" onClick={() => abrir(<DetalleHabito id={h.id} />)}>
          <h3>{h.n}</h3>
          <span className="sm mut">
            {versiones[versionDe(total)]?.nombre} ·{' '}
            {seguidos ? `${seguidos} ${seguidos === 1 ? 'seguido' : 'seguidos'}` : 'racha por empezar'}
          </span>
        </button>
        <button
          type="button"
          className="editar"
          aria-label={`Editar ${h.n}`}
          onClick={() => abrir(<EditorHabito id={h.id} />)}
        >
          ⋯
        </button>
      </div>
      <div className="wk7">
        {dias.map((d) => (
          <DiaDeHabito key={d} habito={h} dia={d} hoy={hoy} />
        ))}
      </div>
      <ProgresoVersion total={total} />
    </article>
  );
}

function DiaDeHabito({ habito: h, dia, hoy }: { habito: Habito; dia: Dia; hoy: Dia }) {
  const { piso } = usePiso();
  const marcar = useMarcarHabito();
  const valor = avanceDe(piso, h, dia);
  const hecho = valor >= h.g;
  const clases = [dia === hoy && 'tdy', !tocaEl(h, dia) && 'off', valor > 0 && !hecho && 'pt'];
  return (
    <button
      type="button"
      className={clases.filter(Boolean).join(' ')}
      aria-pressed={hecho}
      aria-label={`${h.n}, ${formatoDia(dia, { weekday: 'long', day: 'numeric' })}`}
      disabled={dia > hoy}
      onClick={() => marcar(h, dia, hecho ? 0 : h.g)}
    >
      <i style={variables({ '--q': `${(valor / h.g) * 100}%` })} />
      {inicialDia[diaSemana(dia)]}
    </button>
  );
}

function ProgresoVersion({ total }: { total: number }) {
  const version = versionDe(total);
  const siguiente = versiones[version + 1];
  if (!siguiente) return <p className="sm mut">Llegó a su última versión.</p>;
  const desde = versiones[version]?.desde ?? 0;
  return (
    <div className="version">
      <Barra de={(total - desde) / (siguiente.desde - desde)} color="var(--hc)" />
      <p className="sm mut">
        {siguiente.desde - total} para la versión {siguiente.nombre.toLowerCase()}
      </p>
    </div>
  );
}
