import { z } from 'zod';
import { aFecha, type Dia, sumar } from '@/compartido/fechas';
import type { Cambios } from '@/registros/dominio';
import { numero, registro, si, texto } from '@/compartido/campos';

export const repeticiones = {
  '': 'No se repite',
  dia: 'Cada día',
  lab: 'Lunes a viernes',
  sem: 'Cada semana',
  mes: 'Cada mes',
  ano: 'Cada año',
} as const;
export type Repeticion = keyof typeof repeticiones;
export const prioridades = ['Sin prioridad', 'Baja', 'Media', 'Alta'] as const;

export const esquemaEntrada = registro('item', {
  type: z.enum(['evento', 'tarea']),
  t: z.string(),
  /** Día. Vacío solo en tareas sin fecha. */
  d: texto,
  /** Hora HH:MM, o vacío. */
  h: texto,
  min: numero,
  /** Es tiempo propio: no resta horas libres. */
  mio: si,
  ok: si,
  /** Día en que se hizo. */
  od: texto,
  /** Prioridad, índice de `prioridades`. */
  pr: numero,
  rep: z.enum(Object.keys(repeticiones) as [Repeticion, ...Repeticion[]]).catch(''),
  li: texto,
  tags: z.array(z.string()).default([]),
  nt: texto,
  sub: z.array(z.object({ t: z.string(), ok: si })).default([]),
  st: z.enum(['', 'curso']).catch(''),
  /** Días hechos de un evento que se repite. */
  dn: z.array(z.string()).default([]),
  /** Minutos de enfoque acumulados. */
  fm: numero,
  /** Es un concierto. */
  mu: si,
});
export type Entrada = z.infer<typeof esquemaEntrada>;

export const esquemaCierre = registro('cierre', { d: z.string(), bien: texto, foco: texto });
export type Cierre = z.infer<typeof esquemaCierre>;

const ultimoDelMes = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
/** ¿Cae en `dia` algo que empezó en `inicio` y se repite así? Un 31 cae el último día de los meses cortos. */
export function toca(rep: Repeticion, inicio: Dia, dia: Dia): boolean {
  const a = aFecha(inicio);
  const b = aFecha(dia);
  const mismoDia = b.getDate() === Math.min(a.getDate(), ultimoDelMes(b));
  switch (rep) {
    case '':
      return false;
    case 'dia':
      return true;
    case 'lab':
      return b.getDay() % 6 > 0;
    case 'sem':
      return a.getDay() === b.getDay();
    case 'mes':
      return mismoDia;
    case 'ano':
      return mismoDia && a.getMonth() === b.getMonth();
  }
}
/** La siguiente vez después de `desde`. */
export function siguiente(rep: Repeticion, inicio: Dia, desde: Dia): Dia {
  let d = sumar(desde, 1);
  // Un 29 de febrero tarda como mucho ocho años en volver.
  for (let i = 0; i < 3000 && !toca(rep, inicio, d); i++) d = sumar(d, 1);
  return d;
}

export const esTarea = (e: Entrada) => e.type === 'tarea';
const esSerie = (e: Entrada) => e.type === 'evento' && e.rep !== '';
/** Lo que hay un día, ordenado por hora y con lo que no tiene hora al final. */
export const entradasDe = (entradas: readonly Entrada[], dia: Dia) =>
  entradas.filter((e) => e.d === dia || (esSerie(e) && e.d < dia && toca(e.rep, e.d, dia))).sort(porHora);
export const porHora = (a: Entrada, b: Entrada) => (a.h || '99').localeCompare(b.h || '99');
export const hechaEn = (e: Entrada, dia: Dia) => (esSerie(e) ? e.dn.includes(dia) : e.ok);
export const listasDe = (entradas: readonly Entrada[]) => [
  ...new Set([
    'Personal',
    'Trabajo',
    'Casa',
    ...entradas
      .filter(esTarea)
      .map((e) => e.li)
      .filter(Boolean),
  ]),
];

/** Marca o desmarca. Una tarea que se repite deja lista la próxima al cerrarse. */
export function marcar(e: Entrada, hecha: boolean, dia: Dia, hoy: Dia, idNueva: string): Cambios {
  if (esSerie(e)) {
    const otros = e.dn.filter((x) => x !== dia);
    return { [e.id]: { dn: hecha ? [...otros, dia].slice(-400) : otros } };
  }
  const cierre = { ok: hecha, od: hecha ? hoy : null, ...(hecha ? { st: null } : {}) };
  if (!hecha || !e.rep) return { [e.id]: cierre };
  const { id: _, ...resto } = e;
  return {
    [e.id]: { ...cierre, rep: '' },
    [idNueva]: {
      ...resto,
      ok: false,
      od: '',
      st: '',
      fm: 0,
      d: siguiente(e.rep, e.d || hoy, e.d > hoy ? e.d : hoy),
      sub: e.sub.map((s) => ({ t: s.t, ok: false })),
    },
  };
}

export const HORAS_DESPIERTAS = 15;
export const horasLibres = (entradas: readonly Entrada[], dia: Dia) =>
  Math.max(
    0,
    HORAS_DESPIERTAS -
      entradasDe(entradas, dia)
        .filter((e) => e.type === 'evento' && e.h && !e.mio)
        .reduce((n, e) => n + (e.min || 60) / 60, 0),
  );

export const cuadrantes = ['Hazlo ya', 'Planifícalo', 'Resuélvelo rápido', 'Quizá suéltalo'] as const;
export const esUrgente = (e: Entrada, hoy: Dia) => e.d !== '' && e.d <= sumar(hoy, 2);
export const cuadranteDe = (e: Entrada, hoy: Dia) => (e.pr >= 2 ? 0 : 2) + (esUrgente(e, hoy) ? 0 : 1);
/** Lo mínimo que hay que cambiar para que la tarea quede en ese cuadrante. */
export function llevarACuadrante(e: Entrada, cuadrante: number, hoy: Dia) {
  const urge = esUrgente(e, hoy);
  const pr = cuadrante < 2 ? Math.max(2, e.pr) : Math.min(1, e.pr);
  if (cuadrante % 2 === 0) return { pr, d: urge ? e.d : hoy };
  return { pr, d: !urge ? e.d : cuadrante === 1 ? sumar(hoy, 7) : '' };
}
