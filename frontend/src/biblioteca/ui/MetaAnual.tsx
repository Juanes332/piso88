import { avisar } from '@/compartido/avisos';
import { hoy } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Barra } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { Arte } from '@/pixel/Arte';
import { bot, pieza } from '@/pixel/dibujos.js';
import { estadoDe } from '../reglas';
import { EditorMetaAnual } from './EditorMetaAnual';

const lector = `<svg viewBox="0 0 240 190" aria-hidden="true"><g transform="translate(24 0)">${bot(
  'pulpo',
).replace(
  '<svg ',
  '<svg width="192" height="153.6" ',
)}</g>${pieza('libro')}<g class="pgf">${pieza('hoja')}</g></svg>`;

/** El pulpo que lee y cuánto falta para la meta del año. `hojeando` le hace pasar páginas deprisa. */
export function MetaAnual({ hojeando }: { hojeando: boolean }) {
  const { piso, esEjemplo } = usePiso();
  const { abrir } = useDialogos();
  const ano = hoy().slice(0, 4);
  const meta = piso.ajustes.bg;
  const terminados = piso.libro.filter((l) => estadoDe(l) === 'fin');
  const leyendo = piso.libro.filter((l) => estadoDe(l) === 'leyendo');
  const deEsteAno = terminados.filter((l) => l.end.startsWith(ano)).length;
  const paginas = [...terminados, ...leyendo].reduce((n, l) => n + Math.min(l.r, l.p), 0);
  return (
    <section id="bh" className={hojeando ? 'go' : undefined}>
      <Arte id="oct" de={lector} />
      <div className="stackg" style={{ gap: 10 }}>
        <h2>
          {deEsteAno} de {meta} libros en {ano}
        </h2>
        <Barra de={deEsteAno / meta} color="#ffc27a" />
        <p>
          {deEsteAno >= meta
            ? 'Meta cumplida. Todo lo que leas ahora es regalo.'
            : `${paginas} páginas leídas en total. Te faltan ${meta - deEsteAno} para tu meta.`}
        </p>
        <button
          type="button"
          className="b2"
          onClick={() =>
            // Guardar ajustes estrenaría el piso y se perdería el ejemplo sin haberlo pedido.
            esEjemplo ? avisar('Empieza tu piso para poner tu meta anual') : abrir(<EditorMetaAnual />)
          }
        >
          Cambiar meta anual
        </button>
      </div>
    </section>
  );
}
