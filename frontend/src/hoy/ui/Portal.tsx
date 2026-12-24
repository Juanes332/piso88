import { Link } from '@tanstack/react-router';
import { entradasDe, esTarea } from '@/agenda/dominio';
import { leyendoAhora } from '@/biblioteca/reglas';
import { hoy, mesDe, plural } from '@/compartido/fechas';
import { dinero } from '@/finanzas/dominio';
import { balance } from '@/finanzas/reglas';
import type { Bot } from '@/habitos/dominio';
import { rachaGeneral, resumenDelDia } from '@/habitos/reglas';
import { Arte } from '@/pixel/Arte';
import { bot } from '@/pixel/dibujos.js';
import { usePiso } from '@/piso/consultas';
import type { Piso } from '@/piso/dominio';
import { secciones } from '@/marco/secciones';
import { rangos } from '@/sistema/dominio';
import { experiencia, nivelDe, rangoDe } from '@/sistema/reglas';

type Ruta = Exclude<(typeof secciones)[number]['to'], '/'>;
const azulejos: Record<Ruta, { bot: Bot; color: string; dice: (p: Piso) => string }> = {
  '/sistema': {
    bot: 'raya',
    color: '#8fd9f0',
    dice: (p) => {
      const nivel = nivelDe(experiencia(p));
      return `Rango ${rangos[rangoDe(nivel)]?.letra}, nivel ${nivel}`;
    },
  },
  '/habitos': {
    bot: 'ballena',
    color: '#bcd8f7',
    dice: (p) => {
      const { tocan, hechos } = resumenDelDia(p, hoy());
      return `${hechos} de ${tocan.length} hoy`;
    },
  },
  '/tareas': {
    bot: 'cangrejo',
    color: '#ffc9b8',
    dice: (p) => {
      const n = p.item.filter((i) => esTarea(i) && !i.ok && i.d && i.d <= hoy()).length;
      return n ? `${n} para hoy` : 'Al día';
    },
  },
  '/biblioteca': {
    bot: 'pulpo',
    color: '#d9c8f5',
    dice: (p) => {
      const l = leyendoAhora(p)[0];
      return l ? `${l.r} de ${l.p} pág.` : 'Elige un libro';
    },
  },
  '/musica': {
    bot: 'medusa',
    color: '#f7cbe2',
    dice: (p) => {
      const n = p.esc.filter((e) => e.d === hoy()).length;
      return n ? `${plural(n, 'escucha', 'escuchas')} hoy` : '¿Qué suena hoy?';
    },
  },
  '/gastos': {
    bot: 'pez',
    color: '#ffe19a',
    dice: (p) =>
      p.ajustes.budget ? dinero(balance(p, mesDe(hoy())).queda, p.ajustes.cur) : 'Anota el primero',
  },
  '/semana': { bot: 'tortuga', color: '#cbe8b8', dice: (p) => `${entradasDe(p.item, hoy()).length} hoy` },
  '/diario': {
    bot: 'caballito',
    color: '#ffd9c2',
    dice: (p) => (p.jornada(hoy()).note ? 'Escrito hoy' : '¿Cómo fue?'),
  },
  '/metas': { bot: 'raya', color: '#9fd8e6', dice: (p) => `${p.meta.length} en marcha` },
  '/enfoque': {
    bot: 'pulpo',
    color: '#c9ecdf',
    dice: (p) => {
      const min = p.jornada(hoy()).foc;
      return min ? `${min} min hoy` : 'Sal a dar una vuelta';
    },
  },
  '/comidas': {
    bot: 'cangrejo',
    color: '#ffe9bd',
    dice: (p) => p.comida.find((c) => c.d === hoy())?.cen || 'Planea',
  },
  '/listas': {
    bot: 'pez',
    color: '#d3e4f7',
    dice: (p) => {
      const n = p.chk.flatMap((l) => l.its).filter((i) => !i.ok).length;
      return n ? `${n} por marcar` : 'Todo listo';
    },
  },
  '/resumen': { bot: 'ballena', color: '#e3d5f2', dice: (p) => `Racha de ${rachaGeneral(p).dias}` },
  '/fechas': { bot: 'caballito', color: '#ffd3dc', dice: () => 'Cumpleaños' },
};

export function Portal() {
  const { piso } = usePiso();
  return (
    <section className="stackg">
      <h2>Tu portal</h2>
      <div id="tiles">
        {secciones.map((s) => {
          if (s.to === '/') return null;
          const a = azulejos[s.to];
          return (
            <Link key={s.to} to={s.to} style={{ '--k': a.color }}>
              <Arte de={bot(a.bot)} />
              <span>
                <b>{s.nombre}</b>
                <br />
                <span className="sm">{a.dice(piso)}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
