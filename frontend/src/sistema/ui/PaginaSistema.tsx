import { diaSemana, hoy, plural } from '@/compartido/fechas';
import { Barra, Titulo } from '@/compartido/ui/piezas';
import { rafaga } from '@/compartido/ui/rafaga';
import { Arte } from '@/pixel/Arte';
import { articulo as dibujoArticulo, guardian as dibujoGuardian, insignia } from '@/pixel/dibujos.js';
import { Escena } from '@/pixel/Escena';
import { useCambiar, usePiso } from '@/piso/consultas';
import { ID_AJUSTES } from '@/piso/dominio';
import { anunciar } from '../anuncios';
import { articulos, guardianes, rangos } from '../dominio';
import {
  atributosDe,
  brechaDe,
  creditosDe,
  experiencia,
  nivelDe,
  puntosLibres,
  rangoDe,
  xpParaNivel,
} from '../reglas';
import { Mision } from './Mision';

export function PaginaSistema() {
  const { piso } = usePiso();
  return (
    <div className="page stackg">
      <div className="row sp wrap">
        <Titulo objeto="sistema">Sistema</Titulo>
        <p id="crd" className="pill">
          {creditosDe(piso)} créditos
        </p>
      </div>
      <Rango />
      <div className="two">
        <Mision />
        <Atributos />
      </div>
      <Brecha />
      <Ecos />
      <Tienda />
    </div>
  );
}

function Rango() {
  const { piso } = usePiso();
  const xp = experiencia(piso);
  const nivel = nivelDe(xp);
  const r = rangoDe(nivel);
  const rango = rangos[r] ?? rangos[0];
  const proximo = rangos[r + 1];
  const [desde, hasta] = [xpParaNivel(nivel), xpParaNivel(nivel + 1)];
  const mejor = atributosDe(piso).reduce((a, b) => (b.valor > a.valor ? b : a));
  return (
    <section className="sysw stackg" id="rkw">
      <div id="rkh">
        <div className="rkb">
          <i className="halo" style={{ borderColor: rango.color }} />
          <Arte de={insignia(r)} />
        </div>
        <div className="stackg rango">
          <div>
            <p className="mut">{piso.ajustes.name || 'Residente del piso 88'}</p>
            <h2>
              Rango {rango.letra}, nivel {nivel}
            </h2>
            <p>{nivel < 2 ? 'Recién despertado' : mejor.titulo}</p>
          </div>
          <Barra de={(xp - desde) / (hasta - desde)} color={rango.color} />
          <p className="sm mut">
            {hasta - xp} XP para el nivel {nivel + 1}
            {proximo && `. Rango ${proximo.letra} en el nivel ${proximo.desde}`}
          </p>
        </div>
      </div>
    </section>
  );
}

function Atributos() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const libres = puntosLibres(piso);
  const { pt } = piso.ajustes;
  return (
    <section className="sysw stackg">
      <div className="row sp">
        <h2>Atributos</h2>
        <span className="sm">
          {libres > 0 ? `${plural(libres, 'punto', 'puntos')} por repartir` : 'Subes 3 puntos por nivel'}
        </span>
      </div>
      <div className="at">
        {atributosDe(piso).map((a) => (
          <div key={a.id}>
            <div>
              <b>{a.nombre}</b> <span className="sm mut">{a.de}</span>
              <Barra de={a.valor / 100} color={a.color} alto={10} />
            </div>
            <b className="num">{a.valor}</b>
            <button
              type="button"
              className="pbt"
              disabled={libres < 1}
              aria-label={`Subir ${a.nombre}`}
              onClick={() => {
                rafaga('star', 12);
                cambiar({ [ID_AJUSTES]: { kind: 'cfg', pt: { ...pt, [a.id]: (pt[a.id] ?? 0) + 1 } } });
              }}
            >
              +
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function Brecha() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const b = brechaDe(piso);
  const g = guardianes[b.guardian] ?? guardianes[0];
  const energia = b.cerrada ? 0 : Math.max(0, 1 - b.daño / b.energia);
  const ecos = [...new Set(piso.brecha.filter((x) => x.d < b.lunes).map((x) => x.b))].slice(-3);
  const cerrar = () => {
    rafaga('star', 50);
    cambiar({ [`br${b.lunes}`]: { kind: 'brecha', d: b.lunes, b: b.guardian } });
    anunciar('Brecha cerrada', `${g.nombre} ahora es tu eco. +120 créditos y +80 XP.`);
  };
  return (
    <section className="card stackg">
      <div className="row sp wrap">
        <h2>{b.cerrada ? 'Brecha cerrada' : 'Brecha de la semana'}</h2>
        <span className="sm mut">
          {b.cerrada
            ? 'La próxima se abre el lunes'
            : `Se cierra en ${plural(7 - ((diaSemana(hoy()) + 6) % 7), 'día', 'días')}`}
        </span>
      </div>
      <div id="gtb">
        <Escena id="gate" tipo="gate" mundo={{ guardian: b.guardian, energia, ecos }} />
        <div className="tx energia">
          <h3>{g.nombre}</h3>
          <Barra de={energia} color="#ff6b81" />
          <p className="sm">
            {b.cerrada ? 'Vencido' : `${Math.max(0, b.energia - b.daño)} de ${b.energia} de energía`}
          </p>
        </div>
      </div>
      <p className="mut">
        {g.nombre} {g.hace}. Lo debilitas con lo que ya haces: hábitos, tareas, lectura, agua y enfoque.
      </p>
      {!b.cerrada && b.debilitado && (
        <button type="button" className="b" onClick={cerrar}>
          Cerrar la brecha
        </button>
      )}
    </section>
  );
}

function Ecos() {
  const vencidos = new Set(usePiso().piso.brecha.map((b) => b.b));
  return (
    <section className="card stackg">
      <div>
        <h2>Tus ecos</h2>
        <p className="mut">
          Cada guardián que vences se queda de tu lado y pelea contigo la semana siguiente.
        </p>
      </div>
      <div className="eco">
        {guardianes.map((g, i) => (
          <div key={g.nombre} className={vencidos.has(i) ? 'si' : 'no mut'}>
            <Arte de={dibujoGuardian(i)} />
            {vencidos.has(i) ? g.nombre : 'Sin descubrir'}
          </div>
        ))}
      </div>
    </section>
  );
}

function Tienda() {
  const { piso } = usePiso();
  const cambiar = useCambiar();
  const { inv } = piso.ajustes;
  const creditos = creditosDe(piso);
  return (
    <section className="card stackg">
      <div>
        <h2>Tienda del apartamento</h2>
        <p className="mut">
          Se paga con créditos de misiones, niveles y brechas. Lo que compras aparece en Hoy.
        </p>
      </div>
      <div className="sho">
        {articulos.map((a) => (
          <div key={a.id}>
            <Arte de={dibujoArticulo(a.id)} />
            <h3>{a.nombre}</h3>
            {inv.includes(a.id) ? (
              <span className="own">En tu apartamento</span>
            ) : (
              <button
                type="button"
                className="b2"
                disabled={creditos < a.precio}
                onClick={() => {
                  rafaga('coin', 30);
                  cambiar({ [ID_AJUSTES]: { kind: 'cfg', inv: [...inv, a.id] } });
                  anunciar(a.nombre, 'Ya está instalado en tu apartamento.');
                }}
              >
                {a.precio} créditos
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
