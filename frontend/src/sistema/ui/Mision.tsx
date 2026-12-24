import { hoy } from '@/compartido/fechas';
import { Barra } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { useAhora } from '@/compartido/ui/useAhora';
import { useAnotarDia } from '@/diario/ui/useAnotarDia';
import { usePiso } from '@/piso/consultas';
import { anunciar } from '../anuncios';
import { misionDe } from '../reglas';

export function Mision() {
  const { piso } = usePiso();
  const anotar = useAnotarDia();
  const ahora = useAhora();
  const quedan = 1440 - ahora.getHours() * 60 - ahora.getMinutes();
  const mision = misionDe(piso);
  return (
    <section className="sysw stackg">
      <div className="row sp">
        <h2>Misión diaria</h2>
        <span className="sm mut">
          Quedan {Math.floor(quedan / 60)} h {quedan % 60} min
        </span>
      </div>
      {mision.suave && <p className="sm mut">Misión corta de regreso. Empieza suave.</p>}
      <div className="mq">
        {mision.objetivos.map((o) => (
          <div key={o.id} className={o.lleva >= o.meta ? 'ok' : undefined}>
            <i className="sq" />
            <div>
              {o.texto}
              <Barra de={o.lleva / o.meta} color="#4fc4c0" />
            </div>
            <b className="sm">
              {Math.min(o.lleva, o.meta)}/{o.meta}
            </b>
          </div>
        ))}
      </div>
      {mision.cobrada ? (
        <p>
          <b>Recompensa recibida.</b> Mañana llega otra misión.
        </p>
      ) : (
        <button
          type="button"
          className="b"
          disabled={!mision.completa}
          onClick={() => {
            rafaga('coin', 44);
            anotar(hoy(), { mz: true });
            anunciar('Misión completa', '+50 créditos y +30 XP. Te los ganaste.');
          }}
        >
          {mision.completa ? 'Abrir recompensa' : 'Recompensa: 50 créditos y 30 XP'}
        </button>
      )}
    </section>
  );
}
