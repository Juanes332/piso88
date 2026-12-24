/** Día local como AAAA-MM-DD. Se compara y ordena como texto. */
export type Dia = string;
/** Mes como AAAA-MM. */
export type Mes = string;

const dos = (n: number) => String(n).padStart(2, '0');

export const aDia = (d: Date): Dia => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
/** Mediodía local, para que los cambios de hora no muevan el día. */
export const aFecha = (dia: Dia): Date => {
  const [a = 0, m = 1, d = 1] = dia.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
};
export const hoy = (): Dia => aDia(new Date());
export const sumar = (dia: Dia, n: number): Dia => {
  const d = aFecha(dia);
  d.setDate(d.getDate() + n);
  return aDia(d);
};
export const diaSemana = (dia: Dia) => aFecha(dia).getDay();
export const lunesDe = (dia: Dia): Dia => sumar(dia, -((diaSemana(dia) + 6) % 7));
export const semanaDe = (lunes: Dia): Dia[] => [0, 1, 2, 3, 4, 5, 6].map((i) => sumar(lunes, i));
export const diasEntre = (a: Dia, b: Dia) => Math.round((aFecha(b).getTime() - aFecha(a).getTime()) / 864e5);
export const ultimos = (n: number, hasta: Dia = hoy()): Dia[] =>
  Array.from({ length: n }, (_, i) => sumar(hasta, i - n + 1));

export const mesDe = (dia: Dia): Mes => dia.slice(0, 7);
export const moverMes = (mes: Mes, n: number): Mes =>
  mesDe(aDia(new Date(+mes.slice(0, 4), +mes.slice(5) - 1 + n, 1, 12)));
export const diasDelMes = (mes: Mes): Dia[] =>
  Array.from(
    { length: new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate() },
    (_, i) => `${mes}-${dos(i + 1)}`,
  );
/** Huecos antes del día 1 en un calendario que empieza en lunes. */
export const huecosDelMes = (mes: Mes) => (diaSemana(`${mes}-01`) + 6) % 7;

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const formatoDia = (dia: Dia, opciones: Intl.DateTimeFormatOptions) =>
  mayuscula(aFecha(dia).toLocaleDateString('es', opciones));
export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
/** Un decimal como mucho, con coma. */
export const decimal = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
