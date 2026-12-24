import { getRouteApi } from '@tanstack/react-router';
import { useEffect } from 'react';
import { esTarea } from '@/agenda/dominio';
import { type Dia, hoy } from '@/compartido/fechas';
import { Selector } from '@/compartido/ui/campos';
import { Chips, SieteDias, Titulo, totalSieteDias } from '@/compartido/ui/piezas';
import { ponerAmbiente, useAmbiente } from '@/musica/ambiente';
import { minutero } from '@/musica/tiempo';
import { useCambiar, usePiso } from '@/piso/consultas';
import { Escena } from '@/pixel/Escena';
import { duraciones } from '../dominio';
import { anotarMinutos } from '../reglas';
import {
  alternarEnfoque,
  elegirDuracion,
  elegirTarea,
  terminar,
  useAvance,
  useEnfoque,
} from '../temporizador';
import './estilos.css';

const ruta = getRouteApi('/_piso/enfoque');

function Reloj() {
  const { descanso } = useEnfoque();
  const { enRuta, queda } = useAvance();
  return (
    <div id="dive" className={enRuta ? 'run' : undefined}>
      <Escena tipo="drive" id="drv" />
      <div className="tx">
        <p className="enf-tramo">{descanso ? 'Descanso, planeando bajito' : 'En ruta'}</p>
        <p id="ft" className="num" role="timer">
          {minutero(Math.ceil(queda))}
        </p>
      </div>
    </div>
  );
}

function Lluvia() {
  const lluvia = useAmbiente('lluvia');
  return (
    <button type="button" className="b2" onClick={() => ponerAmbiente('lluvia', lluvia ? 0 : 55)}>
      {lluvia ? 'Quitar la lluvia' : 'Poner lluvia de fondo'}
    </button>
  );
}

function Mandos() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const { dur, fin, descanso, tarea } = useEnfoque();
  const pendientes = piso.item.filter((e) => esTarea(e) && !e.ok);
  const sigue = pendientes.some((e) => e.id === tarea);

  const { tarea: pedida } = ruta.useSearch();
  const navegar = ruta.useNavigate();
  useEffect(() => {
    if (pedida === undefined) return;
    elegirTarea(pedida);
    // El enlace ya cumplió. Dejarlo en la URL volvería a imponer la tarea al recargar.
    void navegar({ search: {}, replace: true });
  }, [pedida, navegar]);
  useEffect(() => {
    if (pedida === undefined && tarea && !sigue) elegirTarea('');
  }, [pedida, tarea, sigue]);

  const parar = () => {
    const minutos = terminar();
    if (minutos > 0)
      cambiar(anotarMinutos(piso, minutos, hoy(), tarea), `${minutos} min de enfoque anotados`);
  };
  return (
    <section className="card stackg">
      <Chips
        etiqueta="Duración"
        valor={String(dur)}
        opciones={duraciones.map((n) => [String(n), `${n} min`] as const)}
        onElegir={(n) => elegirDuracion(Number(n))}
      />
      <Selector
        etiqueta={<b>¿En qué te enfocas?</b>}
        valor={sigue ? tarea : ''}
        opciones={[['', 'Sin tarea concreta'], ...pendientes.map((e) => [e.id, e.t] as const)]}
        onCambiar={elegirTarea}
      />
      <div className="row">
        <button type="button" className="b g" onClick={alternarEnfoque}>
          {fin ? 'Pausar' : descanso ? 'Empezar descanso' : 'Despegar'}
        </button>
        <button type="button" className="b2" onClick={parar}>
          Terminar
        </button>
      </div>
      <Lluvia />
    </section>
  );
}

export function PaginaEnfoque() {
  const { piso } = usePiso();
  const minutos = (d: Dia) => piso.jornada(d).foc;
  return (
    <div className="page stackg">
      <Titulo objeto="enfoque">Enfoque</Titulo>
      <div className="two">
        <Reloj />
        <div className="stackg">
          <Mandos />
          <section className="card stackg">
            <h2>{totalSieteDias(minutos)} min en siete días</h2>
            <SieteDias valor={minutos} />
          </section>
        </div>
      </div>
    </div>
  );
}
