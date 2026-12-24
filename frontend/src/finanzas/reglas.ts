import type { Mes } from '@/compartido/fechas';
import type { Piso } from '@/piso/dominio';

const suma = (xs: readonly { n: number }[]) => xs.reduce((a, x) => a + x.n, 0);
export const movimientosDe = (piso: Piso, mes: Mes) =>
  piso.gasto.filter((g) => g.d.startsWith(mes)).sort((a, b) => b.d.localeCompare(a.d));

/** Cuentas de un mes: `total` es presupuesto más ingresos, y `queda` descuenta gastos y fijos. */
export function balance(piso: Piso, mes: Mes) {
  const movimientos = movimientosDe(piso, mes);
  const total = piso.ajustes.budget + suma(movimientos.filter((g) => g.c === 'Ingreso'));
  const gastado = suma(movimientos.filter((g) => g.c !== 'Ingreso'));
  return { movimientos, total, gastado, queda: total - gastado - suma(piso.fijo) };
}
