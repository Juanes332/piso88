import { z } from 'zod';

export const duraciones = [15, 25, 50, 90] as const;
export const MINUTOS_DESCANSO = 5;

export const esquemaEnfoque = z.object({
  /** Minutos de enfoque elegidos. */
  dur: z.number().positive(),
  /** Segundos que faltan mientras está en pausa. */
  queda: z.number(),
  /** Hora en que termina, o 0 si no corre. Contar contra ella hace que recargar no pierda tiempo. */
  fin: z.number(),
  descanso: z.boolean(),
  /** Id de la tarea, o vacío. */
  tarea: z.string(),
});
export type Enfoque = z.infer<typeof esquemaEnfoque>;

const segundosDe = (e: Pick<Enfoque, 'dur' | 'descanso'>) => (e.descanso ? MINUTOS_DESCANSO : e.dur) * 60;
export const enfoqueNuevo = (dur = 25, tarea = ''): Enfoque => ({
  dur,
  queda: dur * 60,
  fin: 0,
  descanso: false,
  tarea,
});

export const restante = (e: Enfoque, ahora: number) => Math.max(0, e.fin ? (e.fin - ahora) / 1000 : e.queda);
export const vencio = (e: Enfoque, ahora: number) => e.fin > 0 && ahora >= e.fin;
/** Lo recorrido, de 0 a 1. */
export const recorrido = (e: Enfoque, ahora: number) =>
  Math.max(0, Math.min(1, 1 - restante(e, ahora) / segundosDe(e)));

export const despegar = (e: Enfoque, ahora: number): Enfoque => ({ ...e, fin: ahora + e.queda * 1000 });
export const pausar = (e: Enfoque, ahora: number): Enfoque => ({
  ...e,
  queda: Math.max(1, restante(e, ahora)),
  fin: 0,
});
/** Tras el enfoque queda listo el descanso, y tras el descanso, otro enfoque. */
export const siguienteTramo = (e: Enfoque): Enfoque => {
  const descanso = !e.descanso;
  return { ...e, descanso, fin: 0, queda: segundosDe({ dur: e.dur, descanso }) };
};
/** Minutos completos de enfoque. El descanso no cuenta. */
export const minutosHechos = (e: Enfoque, ahora: number) =>
  e.descanso ? 0 : Math.floor((e.dur * 60 - restante(e, ahora)) / 60);
