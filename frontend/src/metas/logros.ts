import { tieneVida } from '@/diario/dominio';
import { cumplido, rachaGeneral } from '@/habitos/reglas';
import type { Piso } from '@/piso/dominio';
import { experiencia, nivelDe, rangoDe } from '@/sistema/reglas';
import { rangos } from '@/sistema/dominio';

interface Logro {
  readonly nombre: string;
  readonly cumple: (piso: Piso) => boolean;
}
const tareasHechas = (piso: Piso) => piso.item.filter((i) => i.type === 'tarea' && i.ok).length;
const alcanza = (letra: (typeof rangos)[number]['letra']) => (piso: Piso) =>
  rangoDe(nivelDe(experiencia(piso))) >= rangos.findIndex((r) => r.letra === letra);

/** En el orden en que se muestran. */
export const logros: readonly Logro[] = [
  { nombre: 'Primer arranque', cumple: (p) => p.dia.some(tieneVida) },
  { nombre: 'Siete días seguidos', cumple: (p) => rachaGeneral(p).dias >= 7 },
  { nombre: 'Un mes seguido', cumple: (p) => rachaGeneral(p).dias >= 30 },
  {
    nombre: 'Todo encendido en un día',
    cumple: (p) => p.hab.length > 0 && p.dia.some((j) => p.hab.every((h) => cumplido(p, h, j.d))),
  },
  { nombre: 'Diez días con agua completa', cumple: (p) => p.dia.filter((j) => j.water >= 8).length >= 10 },
  { nombre: 'Cinco páginas de diario', cumple: (p) => p.dia.filter((j) => j.note).length >= 5 },
  { nombre: 'Primer libro terminado', cumple: (p) => p.libro.some((l) => l.r >= l.p) },
  { nombre: 'Semana cerrada', cumple: (p) => p.cierre.length > 0 },
  { nombre: 'Diez tareas hechas', cumple: (p) => tareasHechas(p) >= 10 },
  { nombre: 'Cien tareas hechas', cumple: (p) => tareasHechas(p) >= 100 },
  { nombre: 'Cinco horas de enfoque', cumple: (p) => p.dia.reduce((n, j) => n + j.foc, 0) >= 300 },
  { nombre: 'Diez horas de práctica', cumple: (p) => p.prac.reduce((n, x) => n + x.min, 0) >= 600 },
  { nombre: 'Diez discos escuchados', cumple: (p) => p.disco.filter((d) => d.st === 2).length >= 10 },
  { nombre: 'Siete canciones del día', cumple: (p) => p.dia.filter((j) => j.so).length >= 7 },
  { nombre: 'Primera brecha cerrada', cumple: (p) => p.brecha.length > 0 },
  { nombre: 'Siete misiones diarias', cumple: (p) => p.dia.filter((j) => j.mz).length >= 7 },
  { nombre: 'Rango C', cumple: alcanza('C') },
  { nombre: 'Rango S', cumple: alcanza('S') },
  { nombre: 'Semana cocinada', cumple: (p) => p.comida.filter((c) => c.cen).length >= 7 },
  { nombre: 'Meta de ahorro cumplida', cumple: (p) => p.ahorro.some((a) => a.k >= a.n) },
];
