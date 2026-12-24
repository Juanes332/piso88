import { getRouteApi } from '@tanstack/react-router';
import { type Dia, formatoDia, hoy, lunesDe, semanaDe } from '@/compartido/fechas';
import { useDialogos } from '@/compartido/ui/Dialogo';
import { Pasos, Titulo } from '@/compartido/ui/piezas';
import { usePiso } from '@/piso/consultas';
import { habitosDe } from '../reglas';
import { Azotea } from './Azotea';
import { EditorHabito } from './EditorHabito';
import { IdeasHabito } from './IdeasHabito';
import { semanaVecina } from '@/compartido/semana';
import { TarjetaHabito } from './TarjetaHabito';

const ruta = getRouteApi('/_piso/habitos');

export function PaginaHabitos() {
  const { piso } = usePiso();
  const { abrir } = useDialogos();
  const dia = hoy();
  const { semana = lunesDe(dia) } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  const ir = (destino?: Dia) => void navegar({ search: { semana: destino }, resetScroll: false });
  const dias = semanaDe(semana);
  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <Titulo objeto="habitos">Hábitos</Titulo>
        <button type="button" className="b" onClick={() => abrir(<EditorHabito />)}>
          Nuevo hábito
        </button>
      </div>
      <Azotea hoy={dia} />
      <div className="row sp">
        <h2 id="hwt">
          {semana === lunesDe(dia)
            ? 'Esta semana'
            : `Semana del ${formatoDia(semana, { day: 'numeric', month: 'long' })}`}
        </h2>
        <Pasos de="Semana" onMover={(n) => ir(semanaVecina(semana, n))} onHoy={() => ir()} />
      </div>
      <div id="hwk" className="hw">
        {habitosDe(piso).map((h) => (
          <TarjetaHabito key={h.id} habito={h} dias={dias} hoy={dia} />
        ))}
      </div>
      <IdeasHabito />
    </div>
  );
}
