import { esTarea } from '@/agenda/dominio';
import { decimal, formatoDia, hoy, lunesDe, sumar, ultimos } from '@/compartido/fechas';
import { Barra, SieteDias, Titulo, Vacio } from '@/compartido/ui/piezas';
import { animos } from '@/diario/dominio';
import { cumplido, habitosDe, resumenDelDia } from '@/habitos/reglas';
import { usePiso } from '@/piso/consultas';

const suma = (ns: readonly number[]) => ns.reduce((a, b) => a + b, 0);
const media = (ns: readonly number[]) => (ns.length ? suma(ns) / ns.length : undefined);

export function PaginaResumen() {
  const { piso } = usePiso();
  const hechas = piso.item.filter((i) => esTarea(i) && i.ok);
  return (
    <div className="page stackg">
      <Titulo objeto="resumen">Resumen</Titulo>
      <Cifras />
      <Mapa />
      <div className="two">
        <section className="card stackg">
          <h2>Constancia en 30 días</h2>
          {habitosDe(piso).map((h) => {
            const n = ultimos(30).filter((d) => cumplido(piso, h, d)).length;
            return (
              <div key={h.id}>
                <div className="row sp">
                  <b>{h.n}</b>
                  <span>{n} de 30</span>
                </div>
                <Barra de={n / 30} color="#4fc4c0" />
              </div>
            );
          })}
          {!piso.hab.length && <Vacio>Añade hábitos en Hoy.</Vacio>}
        </section>
        <section className="card stackg">
          <h2>Tareas hechas esta semana</h2>
          <SieteDias valor={(d) => hechas.filter((i) => i.od === d).length} />
        </section>
      </div>
    </div>
  );
}

function Cifras() {
  const { piso } = usePiso();
  const dias = ultimos(30);
  const desde = dias[0] ?? hoy();
  const jornadas = dias.map((d) => piso.jornada(d));
  const sueño = media(jornadas.map((j) => j.sleep).filter(Boolean));
  const animo = media(jornadas.flatMap((j) => (j.mood === undefined ? [] : [j.mood])));
  const cifras = [
    [piso.item.filter((i) => esTarea(i) && i.ok && i.od >= desde).length, 'tareas hechas'],
    [decimal(suma(jornadas.map((j) => j.foc)) / 60), 'horas de enfoque'],
    [decimal(suma(piso.prac.filter((p) => p.d >= desde).map((p) => p.min)) / 60), 'horas de música'],
    [sueño === undefined ? '–' : decimal(sueño), 'horas de sueño por noche'],
    [animo === undefined ? '–' : animos[Math.round(animo)]?.nombre, 'ánimo medio'],
  ] as const;
  return (
    <section className="card hondo">
      <div className="kp">
        {cifras.map(([n, que]) => (
          <div key={que}>
            <b className="num">{n}</b>
            {que}
          </div>
        ))}
        <p className="sm">Últimos 30 días</p>
      </div>
    </section>
  );
}

function Mapa() {
  const { piso } = usePiso();
  const inicio = sumar(lunesDe(hoy()), -77);
  return (
    <section className="card stackg">
      <h2>Doce semanas de hábitos</h2>
      <div id="hm" role="img" aria-label="Mapa de hábitos cumplidos por día en doce semanas">
        {Array.from({ length: 84 }, (_, i) => {
          const d = sumar(inicio, i);
          const { tocan, hechos } = resumenDelDia(piso, d);
          const p = tocan.length ? hechos / tocan.length : 0;
          return (
            <i
              key={d}
              title={`${formatoDia(d, { day: 'numeric', month: 'short' })}: ${Math.round(p * 100)} %`}
              style={
                d > hoy()
                  ? { opacity: 0.3 }
                  : p
                    ? { background: `color-mix(in srgb,#4fc4c0 ${20 + p * 80}%,var(--soft))` }
                    : undefined
              }
            />
          );
        })}
      </div>
      <p className="mut sm">Cada columna es una semana. Más intenso, más hábitos cumplidos ese día.</p>
    </section>
  );
}
