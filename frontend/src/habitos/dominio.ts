import { z } from 'zod';
import { type Dia, diaSemana } from '@/compartido/fechas';
import { numero, registro, texto } from '@/compartido/campos';

export const bots = [
  'ballena',
  'tortuga',
  'medusa',
  'pez',
  'pulpo',
  'caballito',
  'cangrejo',
  'raya',
] as const;
export type Bot = (typeof bots)[number];

export const esquemaHabito = registro('hab', {
  /** Nombre. */
  n: z.string(),
  c: z.enum(bots).catch('pez'),
  /** Meta diaria. */
  g: z
    .number()
    .default(1)
    .transform((g) => g || 1),
  /** Unidad de la meta. */
  u: texto,
  /** Orden. */
  o: numero,
  /** Días de la semana en que toca, domingo = 0. Vacío es todos. */
  dy: z.array(z.number()).default([]),
});
export type Habito = z.infer<typeof esquemaHabito>;

export const colorBot: Record<Bot, string> = {
  ballena: '#8fbcf0',
  tortuga: '#a5dc94',
  medusa: '#f29ccb',
  pez: '#ffcf6b',
  pulpo: '#c3a0ee',
  caballito: '#ffa48d',
  cangrejo: '#ff9186',
  raya: '#7ed0d6',
};
/** El bot crece con los días cumplidos. */
export const versiones = [
  { nombre: 'Prototipo', desde: 0, escala: 0.66 },
  { nombre: 'Mini', desde: 7, escala: 0.8 },
  { nombre: 'Estándar', desde: 21, escala: 0.92 },
  { nombre: 'Turbo', desde: 60, escala: 1.02 },
  { nombre: 'Leyenda', desde: 120, escala: 1.1 },
] as const;
export const versionDe = (dias: number) => versiones.findLastIndex((v) => dias >= v.desde);
export const tocaEl = (h: Habito, dia: Dia) => h.dy.length === 0 || h.dy.includes(diaSemana(dia));

type Idea = readonly [nombre: string, bot: Bot, meta: number, unidad: string];
export const paraEmpezar: readonly Idea[] = [
  ['Moverme', 'ballena', 30, 'min'],
  ['Leer', 'pulpo', 15, 'pág.'],
  ['Meditar', 'medusa', 1, ''],
  ['Dormir a tiempo', 'tortuga', 1, ''],
  ['Cocinar en casa', 'cangrejo', 1, ''],
  ['Ordenar 10 min', 'pez', 1, ''],
  ['Escribir', 'caballito', 1, ''],
  ['Salir al aire libre', 'raya', 1, ''],
];
export const ideas: readonly Idea[] = [
  ['Tomar vitaminas', 'pez', 1, ''],
  ['Estirar', 'raya', 10, 'min'],
  ['Tender la cama', 'tortuga', 1, ''],
  ['Practicar un idioma', 'pulpo', 15, 'min'],
  ['Caminar', 'ballena', 30, 'min'],
  ['Escuchar un álbum', 'medusa', 1, ''],
  ['Llamar a alguien', 'caballito', 1, ''],
  ['Escribir en el diario', 'caballito', 1, ''],
  ['Leer', 'pulpo', 15, 'pág.'],
  ['Tocar mi instrumento', 'medusa', 20, 'min'],
  ['Día sin gastar', 'cangrejo', 1, ''],
  ['Dormir antes de las 11', 'tortuga', 1, ''],
  ['Lavar los platos', 'cangrejo', 1, ''],
  ['Tomar el sol', 'pez', 10, 'min'],
];
