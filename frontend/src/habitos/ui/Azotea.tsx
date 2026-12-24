import type { Dia } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { usePiso } from '@/piso/consultas';
import { Escena } from '@/pixel/Escena';
import { tocaEl } from '../dominio';
import { cumplido, habitosDe, rachaGeneral, resumenDelDia } from '../reglas';
import { DetalleHabito } from './DetalleHabito';
import { Mascota } from './Mascota';

/** Resumen de hoy y los bots de todos los hábitos. Duermen los que hoy faltan por cumplir. */
export function Azotea({ hoy }: { hoy: Dia }) {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const habitos = habitosDe(piso);
  const { tocan, hechos } = resumenDelDia(piso, hoy);
  const { dias, libres } = rachaGeneral(piso);
  return (
    <section id="aq">
      <Escena tipo="roof" id="aqc" />
      <div className="kp3" id="hkp">
        <div>
          <b className="num">
            {hechos} de {tocan.length}
          </b>
          hoy
        </div>
        <div>
          <b className="num">{dias}</b>
          {dias === 1 ? 'día de racha' : 'días de racha'}
        </div>
        <div>
          <b className="num">{libres}</b>
          días libres
        </div>
      </div>
      <div id="aqs">
        {habitos.map((h, i) => (
          <button key={h.id} type="button" onClick={() => abrir(<DetalleHabito id={h.id} />)}>
            <div style={{ animationDelay: `-${i * 1.3}s` }}>
              <Mascota habito={h} dormido={tocaEl(h, hoy) && !cumplido(piso, h, hoy)} />
            </div>
            {h.n}
          </button>
        ))}
        {habitos.length === 0 && <p>Elige una idea de abajo y tu primer bot aparecerá aquí.</p>}
      </div>
    </section>
  );
}
