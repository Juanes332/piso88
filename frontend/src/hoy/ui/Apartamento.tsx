import { useEffect, useRef } from 'react';
import type { Ambiente } from '@/ajustes/dominio';
import { formatoDia, hoy, plural } from '@/compartido/fechas';
import { useAhora } from '@/compartido/ui/useAhora';
import type { Habito } from '@/habitos/dominio';
import { cumplido, rachaGeneral, resumenDelDia, siguienteAvance } from '@/habitos/reglas';
import { useMarcarHabito } from '@/habitos/ui/useMarcarHabito';
import { alternar, useSuena } from '@/musica/reproductor';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';
import { Escena } from '@/pixel/Escena';
import { celebrar } from '@/pixel/escenas.js';
import { usePiso } from '@/piso/consultas';
import { rangos } from '@/sistema/dominio';
import { experiencia, nivelDe, rangoDe } from '@/sistema/reglas';

/** Dónde vive cada bot, en porcentaje. */
const sitios = [
  [2, 60],
  [27, 62],
  [52, 60],
  [77, 62],
  [5, 77],
  [53, 77],
  [29, 78],
  [77, 78],
] as const;

function ambienteDe(elegido: Ambiente, hora: number): Exclude<Ambiente, 'auto'> {
  if (elegido !== 'auto') return elegido;
  if (hora < 6 || hora >= 19) return 'noche';
  if (hora < 9) return 'amanecer';
  return hora >= 17 ? 'atardecer' : 'mediodia';
}
const saludo = (hora: number) =>
  hora < 5 || hora >= 19 ? 'Buenas noches' : hora < 12 ? 'Buenos días' : 'Buenas tardes';

export function Apartamento() {
  const { piso } = usePiso();
  const suena = useSuena();
  const hora = useAhora().getHours();
  const { tocan, hechos } = resumenDelDia(piso, hoy());
  const nivel = nivelDe(experiencia(piso));
  const rango = rangoDe(nivel);
  const { dias, libres } = rachaGeneral(piso);
  const ambiente = ambienteDe(piso.ajustes.amb, hora);
  useFiesta(tocan.length > 0 && hechos === tocan.length);
  return (
    <div id="sea" data-t={ambiente}>
      <Escena
        id="city"
        tipo="room"
        mundo={{
          ambiente,
          luces: tocan.length ? hechos / tocan.length : 0,
          inventario: piso.ajustes.inv,
          rango,
          suena,
        }}
        onTocadiscos={alternar}
      />
      <div id="hi">
        <h1>
          {saludo(hora)}
          {piso.ajustes.name && `, ${piso.ajustes.name}`}
        </h1>
        <p>
          {formatoDia(hoy(), { weekday: 'long', day: 'numeric', month: 'long' })}
          {tocan.length > 0 && `. ${hechos} de ${plural(tocan.length, 'hábito hecho', 'hábitos hechos')}.`}
        </p>
        <div className="row wrap">
          <span className="pill">Racha de {plural(dias, 'día', 'días')}</span>
          <span className="pill">{plural(libres, 'día libre', 'días libres')}</span>
          <span className="pill">
            Rango {rangos[rango]?.letra}, nv {nivel}
          </span>
        </div>
      </div>
      <div id="cr">
        {sitios.map((sitio, i) => {
          const h = tocan[i];
          return h && <Bot key={h.id} habito={h} sitio={sitio} orden={i} />;
        })}
      </div>
    </div>
  );
}

/** Celebra solo cuando el último hábito se cumple a la vista, no al llegar con todo hecho. */
function useFiesta(todoHecho: boolean) {
  const antes = useRef(todoHecho);
  useEffect(() => {
    if (todoHecho && !antes.current) celebrar();
    antes.current = todoHecho;
  }, [todoHecho]);
}

function Bot({
  habito,
  sitio: [x, y],
  orden,
}: {
  habito: Habito;
  sitio: readonly [number, number];
  orden: number;
}) {
  const { piso } = usePiso();
  const marcar = useMarcarHabito();
  const hecho = cumplido(piso, habito, hoy());
  return (
    <button
      type="button"
      className={hecho ? 'cr' : 'cr zz'}
      aria-pressed={hecho}
      style={{ left: `${x}%`, top: `${y}%` }}
      onClick={() => marcar(habito, hoy(), siguienteAvance(piso, habito, hoy()))}
    >
      <div style={{ animationDelay: `-${orden * 1.7}s` }}>
        <Arte de={bot(habito.c)} />
        <span>{habito.n}</span>
      </div>
    </button>
  );
}
