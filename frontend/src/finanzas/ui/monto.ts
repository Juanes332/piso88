import { usePiso } from '@/piso/consultas';
import { dinero } from '../dominio';

/** Escribe una cantidad en la moneda de la persona. */
export function useDinero() {
  const { cur } = usePiso().piso.ajustes;
  return (n: number) => dinero(n, cur);
}
/** Lo que comparten los campos donde se escribe una cantidad. El largo la deja por debajo del tope del servidor. */
export const campoMonto = { inputMode: 'decimal', maxLength: 15, autoComplete: 'off' } as const;
/** Exige algo distinto de cero. */
export const montoObligatorio = {
  ...campoMonto,
  required: true,
  pattern: '.*[1-9].*',
  title: 'Escribe una cantidad',
} as const;
export const textoMonto = (n: number | undefined) => (n ? String(n) : '');
